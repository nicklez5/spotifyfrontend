<template>
  <div className="d-flex w-100 bg-black player-bar">
    <div className="d-flex flex-column mb-2 justify-content-start align-items-start">
    <div className="p-2 d-flex">
            <img src="../../images/album_cover.jpg" height="110px" width="110px" className="p-3"/>
            <div className="d-flex align-items-start justify-content-center flex-column" style="line-height: 0.8;">
            <p class="text-white fw-bold">July</p>
            <p class="text-white">Lil baby</p>
            </div>
            <div class="d-flex justify-content-center align-items-center ms-3 dropup">
              <button class="bg-transparent rounded-pill text-white btn btn-dark px-3 py-2" data-bs-toggle="dropdown" data-bs-offset="0,8">+</button>
              <ul class="dropdown-menu dropdown-menu-dark bg-gradient border-0 shadow">
                <li v-for="p in userPlaylists" :key="p.id">
                    <button class="text-white border-0 dropdown-item">{{ p.name }} <font-awesome-icon icon="fa-solid fa-plus"/></button>

                </li>
              </ul>
            </div>
    </div>

    </div>
  </div>
</template>
<script setup lang="ts">
type PlaylistDto = {id: number; name: string; ownerName: string; visibility: string; coverUrl: string; }
import {ref, onMounted} from "vue";
import api from "@/services/api";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
const userPlaylists = ref<PlaylistDto[]>([]);
const loading = ref(false);
const error = ref<unknown>(null);
async function loadPlaylists(){
  loading.value = true;
  error.value = null;
  try{
    const {data} = await api.get<PlaylistDto[]>('/users/list_of_playlists');
    userPlaylists.value = data;
  }catch(e){
    error.value = e;
  }finally{
    loading.value = false;
  }
}
onMounted(loadPlaylists);
</script>
<style scoped>
:root {
  --sidebar-w: 240px;         /* match your sidebar width */
  --player-h: 42px;           /* player height */
}
.player-bar {
  position: fixed;
  left: 240px;    /* start after the sidebar */
  right: 0;
  bottom: 0;
  height: 32px;
  z-index: 1100;
  background: #181818;        /* Spotify-ish */
  border-top: 1px solid rgba(255,255,255,.08);
  box-shadow: 0 -8px 24px rgba(0,0,0,.35);
}

</style>
