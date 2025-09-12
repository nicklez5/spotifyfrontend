<template>
  <div class="">
    <div class="container-fluid">
      <div class="library-header bg-secondary">
        <h5 class="m-0 text-white">Library <FontAwesomeIcon :icon="faSpinner" v-if="status === 'loading'" spin /> <FontAwesomeIcon v-if="status === 'success'" :icon="faCircleCheck" class="text-primary"/></h5>
        <button class="btn btn-light btn-sm" @click="showModal = true">+ Add Song</button>
      </div>

      <div class="d-flex justify-content-center align-items-center border-3"></div>
      <div class="d-flex py-2 fw-bold border-bottom">
        <div class="col-1">#</div>
        <div class="col-3">Title</div>
        <div class="col-2">Size Bytes</div>
        <div class="col-2">Content Type</div>
        <div class="col-2">Duration</div>
        <div class="col-2">Action</div>
      </div>
      <section v-if="mySongIds && mySongIds.length">
        <div v-for="t in mySongIds" class="py-2 d-flex align-items-center border-bottom">
          <div class="text-white col-1">{{ t }}</div>
          <div class="col-3">
            <div class="fw-semibold">{{ songsById[t].title }}</div>
            <div class="small text-secondary">{{ songsById[t].artist }}</div>
          </div>
          <div class="col-2">
            <div class="fw-semibold">
              {{ bytesToMB(songsById[t].sizeBytes).toPrecision(3) + ' MB' }}
            </div>
          </div>
          <div class="col-2">{{ songsById[t].contentType }}</div>
          <div class="col-2">{{ formatDuration(songsById[t].durationSec) }} min</div>
          <div class="col-2">
            <div class="btn-group">
              <button class="btn btn-sm btn-primary" @click="songStore.toggle(songsById[t].id)">
                {{ songStore.currentSongId === songsById[t].id  && songStore.playing ? '⏸ Pause' : '▶ Play' }}
              </button>

              <button
                class="btn btn-sm btn-success px-3 dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <FontAwesomeIcon :icon="faPlus" />Add
              </button>
              <div v-if="myPlaylists && myPlaylists.length" class="btn-group">
                <ul class="dropdown-menu dropdown-menu-end overflow-auto" style="max-height: 260px">
                  <li v-for="t2 in myPlaylists">
                    <button class="border-0 px-2 dropdown-item" @click="_addTrackToPlaylist(t2.id, songsById[t].id)">{{ t2.name }}</button>
                  </li>
                </ul>
              </div>
              <button class="btn btn-sm btn-danger px-3" @click="removeSong(t)">
                <FontAwesomeIcon :icon="faMinus" />Remove
              </button>
            </div>
          </div>

        </div>
      </section>
    </div>
  </div>
  <div v-if="showModal" class="modal fade show d-block" style="background: rgba(0, 0, 0, 0.5)">
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Add Song</h5>
          <button type="button" class="btn-close" @click="showModal = false"></button>
        </div>
        <div class="modal-body">
          <input
            type="file"
            accept="audio/*"
            ref="fileInput"
            @change="handleFile"
            class="form-control mb-3"
          />
          <input v-model="title" class="form-control mb-2" placeholder="Title" />
          <input v-model="artist" class="form-control" placeholder="Artist" />
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showModal = false">Cancel</button>
          <button class="btn btn-primary" @click="saveSong">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onBeforeMount, onMounted, watch, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useSongStore } from '@/stores/song'
import { useUserStore } from '@/stores/user'
import { usePlaylistStore } from '@/stores/playlist'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faEllipsis, faPlus, faMinus, faSpinner, faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import type { TrackDto } from '@/stores/song'
import { getAudioDuration } from '@/helpers/getAudioDuration'
import { formatDuration } from '@/helpers/getAudioDuration'
const userStore = useUserStore()
const showModal = ref(false)
const title = ref('')
const artist = ref('')
const playlistStore = usePlaylistStore()
const songStore = useSongStore()
const { myPlaylists } = storeToRefs(playlistStore)
const { songsById, mySongIds, currentSongId, status } = storeToRefs(songStore)
const { user } = storeToRefs(userStore)
const durations = ref<Record<number, number>>({})
const audioRefs = ref<Record<number, HTMLAudioElement | undefined>>({})
const file = ref<File | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const playingId = ref<number | null>(null)
const songId = ref<number | null>(null)
function pauseAll() {
  Object.values(audioRefs.value).forEach((a) => a?.pause())
}
async function _addTrackToPlaylist(playlistId: number, songId: number){
  try{
    await playlistStore.addTrackToPlaylist(playlistId, songId);
  }catch(e: any){
    console.error(e);
  }
}

async function handleFile(e: Event) {
  const target = e.target as HTMLInputElement
  const f = target.files?.[0] ?? null
  file.value = f
}
async function saveSong() {
  if (!file.value) return
  console.log('Saving:', title.value, artist.value)
  try {
    const res = await songStore.createSong(title.value, artist.value)
    songId.value = res.data.id

    await songStore.uploadFile(songId.value!, file.value!)
    if (user.value) await songStore.fetchMySongs(user.value.id)
    title.value = ''
    artist.value = ''
    file.value = null
    if (fileInput.value) fileInput.value!.value = ''
    showModal.value = false
  } catch (e: any) {
    console.error(e)
  }
}
async function removeSong(id: number) {
  await songStore.removeSongToLibrary(id)
  if (user.value) await songStore.fetchMySongs(user.value.id)
}
async function fetchDurations(songs: TrackDto[]) {
  for (const s of songs) {
    try {
      durations.value[s.id] = await getAudioDuration(s.streamUrl)
    } catch (e) {
      durations.value[s.id] = 0
    }
  }
}
onMounted(() => {
  watch(
    () => Object.values(songsById.value),
    (newSongs) => {
      if (newSongs.length > 0) fetchDurations(newSongs)
    },
    { immediate: true },
  )
})
onMounted(async () => {
  await userStore.GetMyInfo()
  if (user.value) await songStore.fetchMySongs(user.value.id)
})

const currentUrl = computed(() => currentSongId.value != null ? songsById.value[currentSongId.value]?.streamUrl ?? '' : '')
function bytesToMB(sizeBytes: number): number {
  return sizeBytes / (1024 * 1024)
}
async function togglePlayButton(id: number) {
  console.log('Track playing ' + id)
  const a = audioRefs.value[id]
  if (!a) return
  if (playingId.value === id && !a.paused) {
    a.pause()
    playingId.value = null
    songStore.pause();

    return
  }
  pauseAll()
  try {
    await songStore.play(id);
    await a.play()
    playingId.value = id
  } catch {
    playingId.value = null
  }
}
</script>
<style>
.library-header {
  display: grid;
  grid-template-columns: 1fr auto; /* first child expands, second stays right */
  align-items: center;
  background: rgb(89, 46, 139);
  padding: 0.5rem 1rem;
  text-align: center;
}
.library-header h5 {
  justify-self: center; /* centers Library in the expanded first column */
}
</style>
