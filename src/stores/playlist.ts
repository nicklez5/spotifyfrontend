import {defineStore} from "pinia"
import api from "@/services/api"
import { useUserStore } from "./user";
export enum UploadStatus  { PENDING, UPLOADING,READY, FAILED}
export type TrackDto = {id: number; title: string; artist: string; streamUrl : string; sizeBytes: number; contentType: string; durationSec: number; status: UploadStatus}
export type PlaylistDto = { id: number; name: string; ownerName: string; visibility: string; description: string | null, coverUrl: string | null};
export type PlaylistDetailDto = { id : number; name: string; ownerName: string, coverUrl: string | null, tracks : TrackDto[]}
export type CreatePlaylistDto = {
  name: string;
  description?: string | null;
};
type Status = 'idle' | 'loading' | 'error' | 'success'
export type Visibility = 'PUBLIC' | 'PRIVATE' | 'UNLISTED';
export const usePlaylistStore = defineStore('playlist' , {
  state: () => ({
    songs: [] as TrackDto[],
    myPlaylists: [] as PlaylistDto[],
    playlistsWithSongs: [] as PlaylistDetailDto[],
    detailsByPlaylist: {} as Record<number, PlaylistDetailDto>,
    status: 'idle' as Status,
    error: null as string | null,
  }),
  getters: {
    allWithSongs:(s) => s.playlistsWithSongs,
    playlistCount: (s) => s.myPlaylists.length,
    getPlaylistDetails: (s) => (playlistId: number) => s.myPlaylists[playlistId],
    getTracks: (s) => (playlistId: number) => s.detailsByPlaylist[playlistId]?.tracks ?? [],
    getPlaylist: s => (playlistId: number) => s.detailsByPlaylist[playlistId]
  },
  actions: {
    async uploadCover(playlistId: number, file: File){
      this.status = 'loading';
      this.error = null;
      const form = new FormData();
      form.append('file', file)
      try{
        const {data} = await api.post(`/playlist/${playlistId}/cover`, form)
        const url = data?.coverUrl
        const i = this.myPlaylists.findIndex(p => p.id === playlistId)
        if (i !== -1 && url) this.myPlaylists[i] = { ...this.myPlaylists[i], coverUrl: url }
        this.status = 'success'
        return url;
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to upload cover for playlist " + playlistId;
      }
    },
    async createPlaylist(name: string, description?: string | null){

      this.status = 'loading';
      this.error = null;
      try{
        const payload: CreatePlaylistDto = { name, description: description ?? null };
        const {data} = await api.post<PlaylistDto>('/users/playlists', payload)
        this.myPlaylists.push(data);
        this.status = 'success'
        const auth = useUserStore();
        const uid = auth.userId;
        this.fetchUserPlaylistsWithSongs(uid!);
      }
      catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to load all my playlists"
      }
    },
    async updateVisibilityPublic(playlistId : number){
      const {data} = await api.patch(`/playlist/${playlistId}/makeprivate`, {visibility: "PUBLIC"})
      const i = this.myPlaylists.findIndex(p => p.id === playlistId)
        if (i !== -1) {
          // Vue 3 is fine with direct index assignment, splice is also OK
          this.myPlaylists[i] = { ...this.myPlaylists[i], ...data }
          // or: this.myPlaylists.splice(i, 1, { ...this.myPlaylists[i], ...data })
        }

    },
    async updateVisibilityPrivate(playlistId : number){
      const {data} = await api.patch(`/playlist/${playlistId}/makeprivate`, {visibility: "PRIVATE"})
      const i = this.myPlaylists.findIndex(p => p.id === playlistId)
        if (i !== -1) {
          // Vue 3 is fine with direct index assignment, splice is also OK
          this.myPlaylists[i] = { ...this.myPlaylists[i], ...data }
          // or: this.myPlaylists.splice(i, 1, { ...this.myPlaylists[i], ...data })
        }
    },
    async removePlaylist(playlistId: number){
      this.status = 'loading';
      this.error = null;
      try{
        await api.delete(`/users/playlists/${playlistId}`)
        this.myPlaylists = this.myPlaylists.filter(p => p.id !== playlistId)
        this.playlistsWithSongs = this.playlistsWithSongs.filter(p => p.id !== playlistId);
        delete this.detailsByPlaylist[playlistId];
        this.status = 'success'
      }
      catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to load all my playlists"
      }
    },
    async fetchPlaylistDetails(playlistId: number, userId: number){
      this.status = 'loading';
      this.error = null;
      try{
        const auth = useUserStore();

        const {data} = await api.get<PlaylistDetailDto>(`/playlist/${playlistId}/user/${userId}/detail`)

         const i = this.myPlaylists.findIndex(p => p.id === playlistId)
        if (i !== -1) {
          // Vue 3 is fine with direct index assignment, splice is also OK
          this.myPlaylists[i] = { ...this.myPlaylists[i], ...data }
          // or: this.myPlaylists.splice(i, 1, { ...this.myPlaylists[i], ...data })
        }
        this.status = 'success'
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch songs from playlist";
      }
    },
    async fetchMyPlaylists(){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.get<PlaylistDto[]>('/users/list_of_playlists')
        this.myPlaylists = data;
        this.status = 'success'
      }
      catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to load all my playlists"
      }
    },
    async searchPlaylists(searchTerm: string){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.get<PlaylistDetailDto[]>('/playlist/search',{
          params: {query: searchTerm}
        })
        this.playlistsWithSongs = data;
        this.detailsByPlaylist = Object.fromEntries(data.map(d => [d.id,d]))
        this.status = 'success'
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to serach playlists"
      }
    },
    async fetchUserPlaylistsWithSongs(userId: number){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.get<PlaylistDetailDto[]>(`/playlist/users/${userId}/playlists/with-songs`)
        this.playlistsWithSongs = data;
        this.detailsByPlaylist = Object.fromEntries(data.map(d => [d.id, d]))
        this.status = 'success'
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to load playlists with songs"
      }
    },
    async fetchUserPlaylists( userId: number){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.get<PlaylistDto[]>(`/users/${userId}/list_of_playlists`);
        this.myPlaylists = data;
        this.status = 'success'
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch user playlists"
      }
    },
    async fetchPlaylist(playlistId: number, userId: number){
      this.status = 'loading';
      this.error = null;
      try{
        const auth = useUserStore();

        const {data} = await api.get<PlaylistDto>(`/playlist/${playlistId}/user/${userId}/info`)

         const i = this.myPlaylists.findIndex(p => p.id === playlistId)
        if (i !== -1) {
          // Vue 3 is fine with direct index assignment, splice is also OK
          this.myPlaylists[i] = { ...this.myPlaylists[i], ...data }
          // or: this.myPlaylists.splice(i, 1, { ...this.myPlaylists[i], ...data })
        }
        this.status = 'success'
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch songs from playlist";
      }
    },
    async addTrackToPlaylist(playlistId: number, songId: number){
      this.status = 'loading';
      this.error = null;
      try{
         const {data } = await api.post(`/playlist/${playlistId}/addSong/${songId}`)
         this.$patch(s => {
            s.detailsByPlaylist = {
              ...s.detailsByPlaylist,
              [playlistId]: data,               // replace whole object -> reactive
            };
            s.status = 'success';
          });
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch songs from playlist";
      }
    },
    async removeTrackFromPlaylist(playlistId: number, songId: number){
      this.status = 'loading';
      this.error = null;
      try{
        const {data } = await api.delete(`/playlist/${playlistId}/removeSong/${songId}`)
        this.$patch(s => {
            s.detailsByPlaylist = {
              ...s.detailsByPlaylist,
              [playlistId]: data,               // replace whole object -> reactive
            };
            s.status = 'success';
          });
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch songs from playlist";
      }
    },

    async fetchTracks(playlistId: number, userId: number){
      this.status = 'loading';
      this.error = null;
      try{

        const {data} = await api.get<TrackDto[]>(`/playlist/${playlistId}/user/${userId}`)

        const prev = this.detailsByPlaylist[playlistId] ?? { tracks: [] }
        this.$patch({
          detailsByPlaylist: {
            ...this.detailsByPlaylist,
            [playlistId]: { ...prev, tracks: [...data] },
          },
          // optional: mirror into a flat "songs" if you still need it
          songs: [...data],
          status: 'success',
        })
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to fetch tracks";
      }
    },
    async getPlaylistName(playlistId: number){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.get(`/playlist/${playlistId}/getPlaylistName`);
        this.playlistsWithSongs[playlistId].name = data;
        this.myPlaylists[playlistId].name = data;
        this.detailsByPlaylist[playlistId].name = data;
        this.status = 'success'
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to get playlist name";
      }
    },
    async setPlaylistName(playlistId: number, playlistName: string){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.post(`/playlist/${playlistId}/setPlaylistName`, { name: playlistName});
        const i = this.myPlaylists.findIndex(p => p.id === playlistId)
        if (i !== -1) {
          // Vue 3 is fine with direct index assignment, splice is also OK
          this.myPlaylists[i] = { ...this.myPlaylists[i], ...data }
          // or: this.myPlaylists.splice(i, 1, { ...this.myPlaylists[i], ...data })
        }
        const i2 = this.playlistsWithSongs.findIndex(p => p.id === playlistId)
        if (i2 !== -1) {
          // Vue 3 is fine with direct index assignment, splice is also OK
          this.playlistsWithSongs[i2] = { ...this.playlistsWithSongs[i2], ...data }
          // or: this.myPlaylists.splice(i, 1, { ...this.myPlaylists[i], ...data })
        }
        this.detailsByPlaylist[playlistId].name = data.name;
        this.status = 'success'
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to set playlist name";
      }
    },
    async setPlaylistDescription(playlistId: number, playlistDescription: string){
      this.status = 'loading';
      this.error = null;
      try{
        const {data} = await api.post(`/playlist/${playlistId}/setPlaylistDescription`, { description: playlistDescription});
        const i = this.myPlaylists.findIndex(p => p.id === playlistId)
        if (i !== -1) {
          // Vue 3 is fine with direct index assignment, splice is also OK
          this.myPlaylists[i] = { ...this.myPlaylists[i], ...data }
          // or: this.myPlaylists.splice(i, 1, { ...this.myPlaylists[i], ...data })
        }
        this.status = 'success'
      }catch(e : any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to set playlist name";
      }
    },
    async clearPlaylist(playlistId: number){
      this.status = 'loading';
      this.error = null;
      try{
        const res = await api.delete(`/playlist/${playlistId}/clear`);
        if(res.status === 200){
          this.playlistsWithSongs[playlistId].tracks = [];
          this.detailsByPlaylist[playlistId].tracks = [];
        }
        this.status = 'success'
      }catch(e: any){
        this.status = 'error'
        this.error = e?.message ?? "Failed to clear playlist"
      }
    },
    reset(){
      this.$reset()
    },
  }
})
