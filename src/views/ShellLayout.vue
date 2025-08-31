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
        <button class="bg-transparent text-white border-0 ms-2">Create a playlist</button>
      </div>
      <hr />
    </aside>

    <!-- Main content -->
    <main class="app-content flex-grow-1 p-4 bg-dark text-white d-flex justify-content-center align-items-start">
      <div class="w-100">
        <RouterView />
      </div>
    </main>
  </div>

  <!-- Fixed bottom player -->
  <MusicPlayer />
</template>



<script setup>



import { ref , computed} from 'vue';
import { useRouter } from 'vue-router';
import { setToken,token } from '@/stores/auth';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import MusicPlayer from './MusicPlayer.vue';
const activeLink = ref('home')
const router = useRouter();
const isAuthed = computed(() => !!token.value)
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

</style>
