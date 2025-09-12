import {defineStore} from 'pinia'
import api from '@/services/api'
import axios from 'axios'
import type { UploadStatus } from './playlist';
import { getAudioDuration } from '@/helpers/getAudioDuration';
export type TrackDto = {
  id: number; title: string; artist: string; streamUrl : string; sizeBytes: number; contentType: string; durationSec: number, status? : 'PENDING' | 'UPLOADING' | 'READY' | 'ERROR'
}
type Status = 'idle' | 'loading' | 'error' | 'success'
export const useSongStore = defineStore('song', {
  state: () => ({
    songsById: {} as Record<number, TrackDto>,
    mySongIds: [] as number[],
    currentSongId: null as number | null,
    playing: false as boolean,
    volume: 1 as number,
    progressSec: 0 as number,
    status: 'idle' as Status,
    error: null as string | null,
    uploadPct: {} as Record<number, number>,
  }),
  getters: {
    song: (s) => (id: number) => s.songsById[id] ?? null,
    currentSong: (s) => (s.currentSongId ? s.songsById[s.currentSongId] ?? null : null),
    hasStreamUrl: (s) => (id: number) => !!s.songsById[id]?.streamUrl,
    currentIndex: (s) => s.currentSongId != null ? s.mySongIds.findIndex((id) => id === s.currentSongId) : -1,
    currentUrl(): string {
      return this.currentSong?.streamUrl ?? ''
    },
  },
  actions: {
    upsert(song: Partial<TrackDto> & {id: number}){
      this.songsById[song.id] = {...this.songsById[song.id], ...song}
      if(!this.mySongIds.includes(song.id)) this.mySongIds.unshift(song.id)
    },
    async back(){

    },
    removeLocal(id: number){
      delete this.songsById[id]
      this.mySongIds = this.mySongIds.filter(x => x !== id)
      if(this.currentSongId === id) { this.currentSongId = null; this.playing = false}
      delete this.uploadPct[id]
    },
    async ensureStreamUrl(id: number){
      const {data} = await api.get<{url : string}>(`/songs/${id}/stream-url`)
      const url = data.url
      this.upsert({id, streamUrl: url, status: "READY"})
      return url;
    },
    async createSong(title: string, artist: string){
      this.error = null;
      this.status = 'loading';
      try{
        const res = api.post("/songs",{
          title: title,
          artist: artist,
        });
        const song = (await res).data;
        this.upsert(song);
        this.status = 'success';
        return res;
      }catch( e : any){
        this.status = 'error'
        this.error = e?.response?.data?.message ?? e?.message ?? "Failed to create song"
        throw e
      }
    },
    async addSongToLibrary2(id: number){
      this.error = null;
      this.status = 'loading';
      await api.post(`/library/addSong/${id}`);
      this.status = 'success';
    },
    async addSongToLibrary(id: number){
      this.error = null;
      this.status = 'loading';
      await api.post(`/library/songs/${id}`);
      this.status = 'success';
    },
    async removeSongToLibrary(id: number){
      this.error = null;
      this.status = 'loading';
      await api.delete(`/library/songs/${id}`);
      this.status = 'success'
    },
    async deleteSong(id: number){
      this.error = null;
      this.status = 'loading';
      await api.delete(`/songs/${id}`);
      this.removeLocal(id);
      this.status = 'success';

    },
    async uploadFile(songId: number , file: File){
      const {data: presign} = await api.post<{url: string}>(
        `/songs/${songId}/upload-url`, null, {
          params: {contentType: file.type || 'application/octet-stream'}
        }
      )
      const putUrl = presign.url
      this.upsert({id: songId, status: "UPLOADING", contentType: file.type})
      await axios.put(putUrl, file, {
        headers: {'Content-Type': file.type || 'application/octet-stream'},
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / (e.total ?? file.size))
          this.uploadPct[songId] = pct
        }
      })
      const durationSec = await getAudioDuration(file);
      const {data : dto} = await api.post<TrackDto>(`/songs/${songId}/finalize`, null, {
        params: {sizeBytes: file.size, durationSec}
      })
      this.upsert({...dto, id: songId, status: "READY"})
      this.uploadPct[songId] = 100;
      return dto;
    },
    async play(id?: number) {
      if(id != null) this.currentSongId = id
      if (this.currentSongId == null) return
      await this.ensureStreamUrl(this.currentSongId)
      // your <audio> element component should watch currentSongId / ensureStreamUrl
      this.playing = true

    },
    async toggle(id? : number){
      if(id != null && id !== this.currentSongId) return this.play(id);
      if(this.playing) {this.pause(); return;};

      const targetId = id ?? this.currentSongId;
      if(targetId == null) return;
      await this.play(targetId);
    },
    pause() { this.playing = false },
    next(){
      const i = this.currentIndex;
      if(i < 0) return;
      const nextId = this.mySongIds[i + 1];
      if(nextId != null) this.play(nextId);
    },
    prev(){
      const i = this.currentIndex;
      if(i < 0) return;
      const prevId = this.mySongIds[i - 1];
      if(prevId != null) this.play(prevId);
    },
    setVolume(v: number){
      this.volume = Math.max(0, Math.min(1,v))
    },
    setProgress(p : number){
      this.progressSec = Math.max(0, p);
    },

    async fetchMySongs(userId: number | null) {
      this.status = 'loading'; this.error = null
      try {
        // Example: GET /users/{id}/songs -> TrackDto[]
        const { data } = await api.get<TrackDto[]>(`/users/tracks`)
        const byId: Record<number, TrackDto> = {}
        const ids = data.map(s => (byId[s.id] = s, s.id))
        this.$patch({ songsById: byId, mySongIds: ids })
        this.status = 'success';
      } catch (e: any) {
        this.status = 'error'
        this.error = e?.response?.data?.message ?? e?.message ?? 'Failed to load songs'
      }
    },
    async fetchPlaylistSongs(playlistId: number, userId: number){
      this.status = 'loading';
      this.error = null;
      try{

        const {data} = await api.get<TrackDto[]>(`/playlist/${playlistId}/user/${userId}`)

        const byId: Record<number, TrackDto> = {}
        const ids = data.map(s => (byId[s.id] = s, s.id))
        this.$patch({ songsById: byId, mySongIds: ids })
        this.status = 'success';
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch tracks";
      }
    }
  }
})
