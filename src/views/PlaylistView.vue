<template>
  <div className=" playlist_bg " >

    <div className="d-flex ms-3 ">
      <p class="position-absolute">
      <FontAwesomeIcon v-if="status === 'loading'" :icon="faSpinner" spin />
      <FontAwesomeIcon v-if="status === 'success'" :icon="faCircleCheck" class="text-primary"/>
      </p>
    <div className=" mt-5 align-items-start justify-content-start">

      <CoverUploader
        :playlist-id="props.id"
        :cover-url="coverUrl"
        @updated="handleCoverUpdated"
        />
    </div>
    <div className="d-flex mt-4">
      <div className="d-flex mb-5 pt-5 ms-3 flex-column align-items-start justify-content-center">
        {{ isPrivate ? "Private Playlist" : "Public Playlist" }}
        <br/>
        <h1 className="fw-bold h1 display-3 mt-2">{{ title }}</h1>
        <p>{{ description || 'No description yet' }}</p>
         <div className="d-flex  align-items-center mt-4 ">
        <img src="../../public/images/profilepic.jpg" height="35px" width="50px" class="rounded-circle"/>
        <p className="fs-5 ms-3 fw-bold">{{ username2 }}</p>
        </div>
      </div>

    </div>
    </div>
  </div>
  <div class="d-flex" v-if="mySongIds && mySongIds.length">
  <button class="rounded-circle border-0 spotify_button py-3 px-4 ms-4 mt-2" @click="toggleFirstSong()" :aria-label="isPlaying ? 'Pause' : 'Play'">
    <FontAwesomeIcon :icon="isPlaying2 ? faPause: faPlay"/>
  </button>
  <audio ref="audioEl" :src="currentSrc"></audio>
  <div class="dropdown d-flex align-items-center ms-3">
    <button class="btn btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown"  aria-expanded="false">
    <FontAwesomeIcon :icon="faEllipsis"/>
  </button>
  <ul class="dropdown-menu">
    <li><button class="dropdown-item" @click="openFormModal">Edit Details</button></li>
    <li><button class="dropdown-item" @click="deletePlaylist">Delete</button></li>
    <li><button class="dropdown-item" @click="togglePrivate">{{isPrivate ? 'Make Public' : 'Make Private'}}</button></li>
  </ul>
  </div>
  <ModalForm ref="formModal">
    <div className="d-flex align-items-center justify-content-center font-monospace">
    <h2 className="mb-2">Edit Playlist</h2>
    </div>
    <form @submit.prevent="submitForm">
    <div className="d-flex justify-content-center mb-3 font-monospace">
      <label for="Name">Name:</label>
    </div>
    <input type="text" id="name" v-model="formData.name" className="w-100">
    <div className="d-flex justify-content-center mb-3 mt-2 font-monospace">
      <label for="Name">Description:</label>
    </div>
    <textarea rows="4" type="text" id="desc" v-model="formData.description" className="w-100" placeholder="Add a short description…"></textarea>
    <div className="d-flex align-items-center justify-content-center mt-4">
            <button type="submit" class="border-0  text-white bg-dark px-3 rounded-2 py-2 font-monospace">Submit</button>
    </div>
    </form>
  </ModalForm>
  </div>
  <div class="container-fluid">
    <div class="d-flex py-2 fw-bold border-bottom">
    <div class="col-1">#</div>
    <div class="col-3">Title</div>
    <div class="col-2">Size Bytes</div>
    <div class="col-2">Content Type</div>
    <div class="col-2">Duration</div>
    <div class="col-2">Action</div>
  </div>

    <section v-if="mySongIds && mySongIds.length">
    <ul class="list-unstyled m-0">
      <div v-for="t in mySongIds"  class="py-2 d-flex align-items-center border-bottom">
        <div class="text-white col-1">{{ t }}</div>
        <div class="col-3">
          <div class="fw-semibold">{{ songsById[t].title }}</div>
          <div class="small text-secondary">{{ songsById[t].artist }}</div>
        </div>
        <div class="col-2">
          <div class="fw-semibold">{{ bytesToMB(songsById[t].sizeBytes).toPrecision(3)  + " MB" }}</div>
        </div>
        <div class="col-2">{{ songsById[t].contentType }}</div>
        <div class="col-2">{{ (durations[songsById[t].id]/60).toFixed(2)  ?? "-"}} min</div>
        <div class="col-2">
          <button class="btn btn-sm btn-primary" @click="songStore.toggle(songsById[t].id)" :aria-label="isPlayingInner ? 'Pause' : 'Play'"> {{ songStore.currentSongId === songsById[t].id && songStore.playing  ? '⏸ Pause' : '▶ Play' }}</button>
          <button class="btn btn-sm btn-danger" @click="toggleRemove(songsById[t].id)"><FontAwesomeIcon :icon="faMinus"/>Remove</button>
          <button v-if="userId" class="btn btn-sm btn-success" @click="toggleAdd(songsById[t].id)"><FontAwesomeIcon :icon="faMinus"/>Add</button>
        </div>

      </div>
    </ul>
    </section>
    <p v-else class="text-white">No tracks yet</p>
  </div>

</template>
<script setup lang="ts">
import ModalForm from "./PlaylistModal.vue";
import {useRouter} from "vue-router"
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import {onMounted, watch, computed,ref, onBeforeUnmount, reactive} from "vue"
import { storeToRefs } from "pinia";
import { faPlay,faPause, faEllipsis,faMinus, faAdd } from "@fortawesome/free-solid-svg-icons";
import { usePlaylistStore, type PlaylistDetailDto, type PlaylistDto } from "@/stores/playlist";
import CoverUploader from "@/components/CoverUploader.vue";
import { useUserStore, type MeDto } from "@/stores/user";
import { getAudioDuration } from "@/helpers/getAudioDuration";
import { useSongStore ,type TrackDto} from "@/stores/song";
import { faCircleCheck, faSpinner } from "@fortawesome/free-solid-svg-icons";
const props = defineProps<{ id: number; userId? : number }>()
const playlistStore = usePlaylistStore()
const userStore = useUserStore();
const songStore = useSongStore();
const {myPlaylists, detailsByPlaylist,status, error, songs} = storeToRefs(playlistStore)
const {currentSongId, songsById, mySongIds} = storeToRefs(songStore);
const curId = computed(() => Number(props.id))
const {user} = storeToRefs(userStore);
const audioEl = ref<HTMLAudioElement | null>(null)
const audioRefs = ref<Record<number, HTMLAudioElement | undefined>>({})
const playingId = ref<number | null>(null)
const currentSrc = '../audio/fine_china.mp4'
const isPlaying = ref(false);
const isPlayingInner = ref(false);
const isPrivate = ref(false);
const durations = ref<Record<number , number>>({})

const router = useRouter();
function bytesToMB(sizeBytes: number): number{
  return sizeBytes / (1024 * 1024);
}
function pauseAll() {
  Object.values(audioRefs.value).forEach(a => a?.pause())
}
const firstSongId = computed(() => mySongIds.value[0])
const isCurrentSongPlaying = computed(() =>
  firstSongId != null &&
  songStore.currentSongId === firstSongId.value &&
  songStore.playing
);
const isPlaying2 = computed(() => songStore.playing);
function toggleFirstSong() {
  if (firstSongId != null) {
    songStore.toggle(firstSongId.value);
  }
}
async function togglePlay(){
  const a = audioEl.value
  if(!a) return
  if(isPlaying.value){
    a.pause()
    isPlaying.value = false
  }else{
    try{
      await a.play()
      isPlaying.value = true
    }catch(e){
      isPlaying.value = false
    }
  }
}
async function toggleAdd(songId: number){
  try{
    await songStore.addSongToLibrary2(songId);
  }catch(e:any){
    console.error(e);
  }
}
async function toggleRemove(songId: number){
  try{
    await playlistStore.removeTrackFromPlaylist(props.id, songId);
    playlistStore.fetchTracks(props.id,props.userId!);
  }catch(e:any){
    console.error(e);
  }
}
async function togglePlayButton(id: number){
  console.log("Track playing " + id)

  const a = audioRefs.value[id]

  if(!a) return
  if (playingId.value === id && !a.paused) {
    a.pause()
    songStore.pause();
    playingId.value = null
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
function handleCoverUpdated(newUrl : string | null){
  coverUrl.value = newUrl ?? null;
}
async function togglePrivate(){
  const a = listItem.value?.visibility
  if(a === "PRIVATE"){
    await playlistStore.updateVisibilityPublic(props.id);

    isPrivate.value = false;
  }else{
    try{
      await playlistStore.updateVisibilityPrivate(props.id);

      isPrivate.value = true;
    }catch(e){
      isPrivate.value = false;
    }
  }
  await playlistStore.fetchPlaylist(curId.value,userID.value!)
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
async function deletePlaylist() {
  await playlistStore.removePlaylist(props.id)
  await playlistStore.fetchMyPlaylists();
  router.push({name: "home"})
}

const username = computed(() => (user.value as MeDto)?.fullName ?? "...")
const username2 = computed(() => {
  const p1 = myPlaylists.value?.find(p => p.id === props.id)
  return p1?.ownerName ?? '...'
})
const uid = props.userId ?? userStore.user!.id;
onMounted(async () => {
  if(!props.userId)
  await userStore.GetMyInfo();
  const uid = props.userId ?? userStore.user!.id;
  await playlistStore.fetchMyPlaylists();
  await playlistStore.fetchPlaylist(props.id, uid);
  await playlistStore.fetchTracks(props.id, uid);
  await playlistStore.fetchUserPlaylistsWithSongs(uid);
  await playlistStore.fetchUserPlaylists(uid)
  await songStore.fetchPlaylistSongs(props.id,uid);
})
const userID = computed(() =>
  props.userId ?? (user.value as MeDto | undefined)?.id ?? userStore.user?.id
)

onMounted(() => {
  watch(
    () => Object.values(songsById.value),
    (newSongs) => {
      if (newSongs.length > 0) fetchDurations(newSongs)
    },
    { immediate: true },
  )
})
// onMounted(async () => {
//   if (!myPlaylists.value.length) await playlistStore.fetchMyPlaylists()
//   //await playlistStore.fetchMyPlaylists()
//   await playlistStore.fetchPlaylist(props.id,userID.value!) // details for this page (optional)
// })
// onMounted(async () => {
//   if(!props.userId) await playlistStore.fetchTracks(props.id, userStore.user!.id);
// })
// onMounted(async () => {
//   if(props.userId) await playlistStore.fetchUserPlaylistsWithSongs(props.userId)
// })
watch(
  () => curId.value,
  async (id) => {
    await songStore.fetchPlaylistSongs(id,uid) // should set detailsByPlaylists[id]
  },
  { immediate: true }
)
// onMounted(async() => {
//   await playlistStore.fetchUserPlaylists(userID.value!)
// })
// prefer details map, fall back to list item
type AnyPlaylist = PlaylistDetailDto | PlaylistDto

//const tracks = computed<TrackDto[]>(() => songsById.value[curId.value]?.tracks ?? []);
const details = computed<AnyPlaylist | null>(() =>
  myPlaylists.value.find((p:PlaylistDto) => p.id === curId.value) ?? null
)
const listItem = computed<PlaylistDto | null>(() =>
  myPlaylists.value.find((p:PlaylistDto) => p.id === curId.value) ?? null
)
const coverUrl = ref<string | null>(null)
watch(
  () => listItem.value?.coverUrl,
  (u) => { coverUrl.value = u ?? null; },
  { immediate: true }
);
// title/cover with safe fallback (support either field name)
const title = computed(() =>
  details.value?.name ??
  (details.value as any)?.playlistName ?? '...'
)
onMounted(() => {
  isPrivate.value = listItem.value?.visibility === 'PUBLIC' ? false : true;
})
const description = computed(() => listItem.value?.description ?? null)
const formModal = ref<InstanceType<typeof ModalForm>| null>(null);
const formData = reactive({
  name: details.value?.name,
  description: listItem.value?.description
})
const openFormModal = () => {
   formData.name = title.value ?? ''
  formData.description = description.value ?? ''
  formModal.value?.openModal();
}
async function submitForm(){
 await playlistStore.setPlaylistName(props.id, formData.name ?? '');

 await playlistStore.setPlaylistDescription(props.id, formData.description ?? "")
 await playlistStore.fetchPlaylist(curId.value,userID.value!)
  formModal.value?.closeModal();

}

function onEnded() { isPlaying.value = false}
onMounted(() => audioEl.value?.addEventListener('ended', onEnded))
onBeforeUnmount(() => audioEl.value?.removeEventListener('ended', onEnded))
</script>
<style>
  .playlist_bg{
    background-color: #343a40;
    height: 300px;
  }
  .h1{
    font-size: 32px;
  }
  .spotify_button{
    transition: transform 160ms ease, box-shadow 160ms ease;
    transform: translateY(0) scale(1);
    background-color: #2dc653;
    box-shadow: 0 0 0 rgba(0,0,0,0);      /* idle */
    will-change: transform, box-shadow;
  }
  .spotify_button:hover{
    transform: translateY(-2px) scale(1.03);
    box-shadow: 0 10px 20px rgba(0,0,0,.2), 0 3px 6px rgba(0,0,0,.12);
  }
</style>
