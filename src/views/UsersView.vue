<template>
  <div class="container-fluid">
    <div
      class="bg123 row align-items-center fw-semibold text-white rounded-3 px-3 py-2   border-2 side-link2"
    >
      <h4 class="col-5">Username</h4>
      <h4 class="col-3 text-center">Playlist Count</h4>
      <h4 class="col-3 text-md-end">Date Joined</h4>
    </div>
    <br />

    <RouterLink
      :to="{ name: 'user', params: { id: u.id } }"
      class="side-link2 row row-pill align-items-center position-relative mb-1 px-3 py-2 bg123 rounded-3 text-decoration-none text-white"
      active-class="is-active"
      exact-active-class="is-active"
      v-for="u in users"
      :key="u.id"
    >
      <div class="col-5">{{ u.fullName }}</div>
      <div class="col-3 text-center">{{ u.playlistCount }}</div>
      <div class="col-3 text-md-end">{{ new Date(u.createdAt).toLocaleDateString() }}</div>
    </RouterLink>
  </div>
</template>
<script setup lang="ts">
import { useUserStore } from '@/stores/user'
import { storeToRefs } from 'pinia'
import { type MeDto } from '@/stores/user'
import { onMounted, ref, watch } from 'vue'

const userStore = useUserStore()
const { users } = storeToRefs(userStore)
onMounted(async () => {
  await userStore.getUsers()
})
</script>
<style>
.bg123 {
  background-color: #f86368;
  height: 45px;
}
.side-link2 {
  display: flex;
  align-items: center;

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
