<template>
  <div className="d-flex w-100 bg-black player-bar">
    <div className="d-flex flex-column mb-2 justify-content-start align-items-start">
      <div className="p-2 d-flex">
        <img src="../../public/images/album_cover.jpg" height="110px" width="110px" className="p-3" />
        <div
          className="d-flex align-items-start justify-content-center flex-column"
          style="line-height: 0.8"
        >
          <p class="text-white fw-bold">{{ currentSong?.title }}</p>
          <p class="text-white">{{ currentSong?.artist }}</p>
        </div>
        <div class="d-flex justify-content-center align-items-center ms-3 dropup">
          <button
            class="bg-transparent rounded-pill text-white btn btn-dark px-3 py-2"
            data-bs-toggle="dropdown"
            data-bs-offset="0,8"
          >
            +
          </button>
          <ul class="dropdown-menu dropdown-menu-dark bg-gradient border-0 shadow">
            <li v-for="p in userPlaylists" :key="p.id">
              <button class="text-white border-0 dropdown-item" @click="add2Playlist(p.id,currentSongId!)">
                {{ p.name }} <font-awesome-icon icon="fa-solid fa-plus" />
              </button>
            </li>
          </ul>
        </div>
        <div class="position-absolute top-50 start-50 translate-middle z-2 ">
          <div class="d-flex align-items-center gap-3 flex-nowrap">
            <button class="btn btn-link btn-sm text-white p-0" @click="shuffleSongs()">
              <FontAwesomeIcon :icon="faShuffle" class="fs-5" />
            </button>

          <button class="btn btn-link btn-sm text-white p-0" @click="songStore.prev()">
            <FontAwesomeIcon :icon="faBackward" class="fs-5" />
          </button>
          <button
            class="btn btn-light rounded-circle d-flex align-items-center justify-content-center"
            style="width: 44px; height: 44px"
            @click="songStore.toggle()"
          >
            <FontAwesomeIcon :icon="playing ? faPause : faPlay" class="text-dark fs-5" />
          </button>
          <button class="btn btn-link btn-sm text-white p-0" @click="songStore.next()">
            <FontAwesomeIcon :icon="faForward"  class="fs-5"/>
          </button>
          <button class="btn btn-link btn-sm text-white p-0" @click="onSongEnd()">
            <FontAwesomeIcon :icon="faRepeat" class="fs-5" />
          </button>
          </div>
        </div>

        <div
          class="position-absolute bottom-0 start-50 translate-middle-x px-4"
          style="width: min(900px, 60vw)"
        >
        <span class="time text-white">{{ format(songStore.progressSec) }} / {{ format(durationSec) }}</span>
          <input
            type="range"
            min="0"
            class="form-range w-100 m-0"
            :max="durationSec"
            step="1"
            :value="songStore.progressSec"
            @input="onSeek"
            style="flex: 1"
          />
        </div>
        <div class="d-flex align-items-center justify-content-center text-white">
          <div
          class="position-absolute top-50 end-0 translate-middle-y">
        <FontAwesomeIcon :icon="faVolumeHigh" class="me-3 mb-1"/>
        <input type="range" min="0" class="form-range w-75 m-0" :max="1" step="0.01" :value="songStore.volume" @input="onVol" style="width: 110px"/>
        </div>
        <audio
          ref="player"
          :src="songStore.currentUrl"
          preload="metadata"
          @timeupdate="onTime"
          @loadedmetadata="onLoaded"
          @ended="songStore.next()"
          @error="onError"
        />
        </div>

      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
type PlaylistDto = {
  id: number
  name: string
  ownerName: string
  visibility: string
  coverUrl: string
}
import { ref, onMounted, computed, watch, nextTick } from 'vue'
import api from '@/services/api'
import { storeToRefs } from 'pinia'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import {
  faPause,
  faForward,
  faBackward,
  faShuffle,
  faRepeat,
  faVolumeHigh,
  faPlay,
  faCommentDots
} from '@fortawesome/free-solid-svg-icons'
import { useSongStore, type TrackDto } from '@/stores/song'
import { usePlaylistStore } from '@/stores/playlist'
const userPlaylists = ref<PlaylistDto[]>([])
const loading = ref(false)
const error = ref<unknown>(null)
const songStore = useSongStore()
const playlistStore = usePlaylistStore();
const { songsById, currentSongId, progressSec, volume, playing, currentUrl, mySongIds } =
  storeToRefs(songStore)
const currentSong = computed<TrackDto | null>(() => {
  const id = currentSongId.value
  return id != null ? (songsById.value[id] ?? null) : null
})
async function add2Playlist(playlistId: number, songId: number){
  await playlistStore.addTrackToPlaylist(playlistId, songId);

}
const repeatOne = ref(false);
function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function shuffleSongs() {
  mySongIds.value = shuffle(mySongIds.value);
  currentSongId.value = mySongIds.value[0]
}
function onSongEnd() {
  if (repeatOne.value && songStore.currentSongId) {
    songStore.toggle(songStore.currentSongId); // replay same song
  } else {
    songStore.next(); // normal behavior
  }
}
const player = ref<HTMLAudioElement | null>(null)
const durationSec = ref(0)
function format(sec: number) {
  if (!Number.isFinite(sec)) return '0:00'
  sec = Math.max(0, Math.floor(sec))
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
function onTime(e: Event) {
  const a = e.target as HTMLAudioElement
  songStore.setProgress(a.currentTime || 0)
}
function onLoaded(e: Event) {
  const a = e.target as HTMLAudioElement
  durationSec.value = Number.isFinite(a.duration) ? Math.round(a.duration) : 0
}
function onError() {
  // Stream URL might have expired; force refresh and replay
  if (songStore.currentSongId != null) songStore.play(songStore.currentSongId)
}
function onVol(e: Event) {
  const v = Number((e.target as HTMLInputElement).value)
  songStore.setVolume(v)
  if (player.value) player.value.volume = v
}
function onSeek(e: Event) {
  const t = Number((e.target as HTMLInputElement).value)
  if (player.value) {
    player.value.currentTime = t
    songStore.setProgress(t)
  }
}
watch([currentUrl, playing], async () => {
  const a = player.value
  if (!a) return
  // always apply volume from store
  a.volume = volume.value
  if (!currentUrl.value) {
    a.pause()
    return
  }
  // ensure the <audio> has new src before play
  await nextTick()
  try {
    playing.value ? await a.play() : a.pause()
  } catch {
    // autoplay might be blocked; leave it paused
  }
})

async function loadPlaylists() {
  loading.value = true
  error.value = null
  try {
    const { data } = await api.get<PlaylistDto[]>('/users/list_of_playlists')
    userPlaylists.value = data
  } catch (e) {
    error.value = e
  } finally {
    loading.value = false
  }
}
onMounted(loadPlaylists)
</script>
<style scoped>
:root {
  --sidebar-w: 240px; /* match your sidebar width */
  --player-h: 42px; /* player height */
}
.player-bar {
  position: fixed;
  left: 240px; /* start after the sidebar */
  right: 0;
  bottom: 0;
  height: 32px;
  z-index: 1100;
  background: #181818; /* Spotify-ish */
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.35);
}
</style>
