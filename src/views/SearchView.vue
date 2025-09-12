<template>
  <div class="container-fluid">
  <div class="d-flex align-items-center justify-content-center">
  <form @submit.prevent="handleSearch" class="w-50 d-flex">
    <input type="text" v-model="searchText" placeholder="Search..." class="w-100 p-3">
    <button type="submit" class="bg-success text-white rounded-1 fw-semibold">Search</button>
    </input>
  </form>


  </div>
  <br/>
  <p>
    <FontAwesomeIcon v-if="status === 'loading'" :icon="faSpinner" spin />

    <FontAwesomeIcon v-if="status === 'success'" :icon="faCircleCheck" class="text-primary"/>
  </p>
  <div>
    <p>You searched for {{ searchText }}</p>
  </div>
  <div class="border-0 card rounded-0 overflow-hidden w-100">
    <div class="row g-1 h-100 d-flex gap-3 bg-dark">
      <div
        v-for="t in playlistsWithSongs"
        :key="t.id"

        @click.prevent="goToPlaylist(t)"
        class="side-link2 flex-column text-decoration-none text-reset col-auto d-flex align-items-center gap-3 playlist-tile text-decoration-none text-reset rounded-3"
        active-class="is-active"
        exact-active-class="is-active"


        style="width: 250px"
      >
      <img :src="getCover(t)" height="104px" />
      <h4
        className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5 mt-1"
      >
        {{ t.name }}
      </h4>
      </div>
    </div>
  </div>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, watchEffect } from 'vue';
import { usePlaylistStore, type PlaylistDetailDto } from '@/stores/playlist';
import { type UserPublicDto } from '@/stores/user';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faSpinner, faCircleCheck} from '@fortawesome/free-solid-svg-icons'
import api from '@/services/api';
const playlistStore =  usePlaylistStore();
function getCover(t: any) {
  return t.coverUrl
}
const router = useRouter()
const ownerIds = ref<Record<string, number>>({})
const {myPlaylists, detailsByPlaylist, playlistsWithSongs, status} = storeToRefs(playlistStore)
const error = ref('')
async function handleSearch(){
  await playlistStore.searchPlaylists(searchText.value);

}
async function goToPlaylist(t: any) {
  const { data } = await api.get<UserPublicDto>('/users/profileinfo', { params: { fullName: t.ownerName } })
  router.push({ name: 'playlist-user', params: { id: String(t.id), userId: String(data.id) } })
}

const searchText = ref('')
</script>
<style>
.side-link2 {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 5px 12px;
  border-radius: 8px;
  text-decoration: none;
  color: #b3b3b3 !important;
}
.side-link2:hover {
  color: #fff !important;
  background: #1f1f1f !important;
}
.side-link2.is-active {
  color: #fff !important;
  background: #282828;
  font-weight: 600;
}
</style>
