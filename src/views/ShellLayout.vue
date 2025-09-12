<template>
  <div class="app-shell d-flex">
    <!-- Sidebar -->
    <aside class="sidebar bg-black text-white">
      <br />
      <RouterLink to="/" class="side-link" active-class="is-active" exact-active-class="is-active">
        <font-awesome-icon icon="fa-solid fa-house" class="side-link-icon" />
        <span>Home</span>
      </RouterLink>
      <RouterLink to="/search" class="side-link" active-class="is-active" exact-active-class="is-active">
        <font-awesome-icon icon="fa-solid fa-magnifying-glass" class="side-link-icon" />
        <span>Search</span>
      </RouterLink>
      <RouterLink to="/library" class="side-link" active-class="is-active" exact-active-class="is-active">
        <font-awesome-icon icon="fa-solid fa-book" class="side-link-icon" />
        <span>Your Library</span>
      </RouterLink>

      <div class="fw-normal fs-5 ms-2 mt-3 mb-4">PLAYLISTS</div>
      <div class="d-flex align-items-center ms-2">
        <font-awesome-icon icon="fa-solid fa-plus" class="side-link-icon2" />
        <button class="bg-transparent text-white border-0 ms-2" @click="openFormModal" >Create a playlist</button>
        <ModalForm ref="formModal">
          <div className="d-flex align-items-center justify-content-center font-monospace">
            <h2 className="mb-2">Create Playlist</h2>
          </div>
          <form @submit.prevent="submitForm">
          <div className="d-flex justify-content-center mb-3 font-monospace">
            <label for="Name">Name:</label>
          </div>
          <input type="text" id="name" v-model="formData.name" className="w-100">
          <div className="d-flex justify-content-center mb-3 mt-2 font-monospace">
            <label for="Name">Description:</label>
          </div>
          <textarea rows="4" type="text" id="desc" v-model="formData.description" className="w-100"  placeholder="Add a short description…">

          </textarea>
          <div className="d-flex align-items-center justify-content-center mt-4">
            <button type="submit" class="border-0  text-white bg-dark px-3 rounded-2 py-2 font-monospace">Submit</button>
          </div>

          </form>
        </ModalForm>
      </div>
      <hr />
      <li
        v-for="p in safePlaylists"
        :key="p.id"
        class="text-center"
      >
        <RouterLink :to="{name: 'playlist', params: {id: p.id}}" class="side-link2" active-class="is-active" exact-active-class="is-active">
        <p class="text-white">{{ p.name }}</p>
        </RouterLink>
      </li>
    </aside>

    <!-- Main content -->
    <main class="app-content flex-grow-1 p-0 bg-dark text-white d-flex justify-content-center align-items-start">
      <div class="w-100">
        <RouterView v-if="booted"/>
      </div>
    </main>
  </div>

  <!-- Fixed bottom player -->
  <MusicPlayer />
</template>



<script setup>
import ModalForm from './PlaylistModal.vue';
import { useUserStore } from '@/stores/user';
import { usePlaylistStore } from '@/stores/playlist';
import { ref , computed, onMounted, reactive, toRaw, watch} from 'vue';
import { useRouter } from 'vue-router';
import { setToken,token } from '@/stores/auth';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { storeToRefs } from 'pinia';
import MusicPlayer from './MusicPlayer.vue';
const activeLink = ref('home')
const router = useRouter();
const isAuthed = computed(() => !!token.value)
const playlistStore = usePlaylistStore();
const userStore = useUserStore();
const {user} = storeToRefs(userStore);

const {myPlaylists, playlistsWithSongs} = storeToRefs(playlistStore);
const safePlaylists = computed(() =>
  (myPlaylists.value ?? []).filter(p => p && p.id != null)
)
const booted = ref(false);
onMounted( async () => {
  await playlistStore.fetchMyPlaylists();
  await userStore.GetMyInfo();
  booted.value = true;
})

const formModal = ref(null);
const formData = reactive({
  name: '',
  description : ''
})
const openFormModal = () => {
  formModal.value.openModal();
}
async function submitForm (){
  console.log('Form submitted:', toRaw(formData));
  await playlistStore.createPlaylist(formData.name, formData.description);
  formModal.value.closeModal();
  formData.name = ""
  formData.description = ""
}
function logout() {
  setToken(null);
  router.push({name: "login"});
};

</script>





<style scoped>
:root {
  --sidebar-w: 240px;         /* match your sidebar width */
  --player-h: 42px;           /* player height */
}
.app-shell{ min-height: 100vh; }
.sidebar { min-height: 100vh; width: var(--sidebar-w);  overflow: auto; width:320px; background:#121212; padding:12px; height: 110vh; font-size: 23px; font-family: sans-serif; font-weight: bold;}
.side-link:first-child{
    margin-top: 32px;
}
.side-link-icon{
  font-size: 32px;
}
.side-link-icon2{
  font-size: 46px;
  background-color: grey;
  padding: 8px;
}
.side-link {
  display:flex; align-items:center; gap:1.5rem;
  padding:10px 12px; border-radius:8px; text-decoration:none;
  color:#b3b3b3 !important;   /* beat Bootstrap */


}
.side-link:hover { color:#fff !important; background:#1f1f1f; }
.side-link.is-active { color:#fff !important; background:#282828; font-weight:600; }
.player-bar {
  position: fixed;
  left: var(--sidebar-w);     /* start after the sidebar */
  right: 0;
  bottom: 0;
  height: var(--player-h);
  z-index: 1100;
  background: #181818;        /* Spotify-ish */
  border-top: 1px solid rgba(255,255,255,.08);
  box-shadow: 0 -8px 24px rgba(0,0,0,.35);
}
.side-link2{
  display:flex; align-items:center; gap:1.5rem;
  padding:5px 12px; border-radius:8px; text-decoration:none;
  color:#b3b3b3 !important;
}
.side-link2:hover { color:#fff !important; background:#1f1f1f; }
.side-link2.is-active { color:#fff !important; background:#282828; font-weight:600; }
</style>
