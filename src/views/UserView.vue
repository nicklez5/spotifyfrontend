<template>
  <div className="d-flex min-vh-100">
    <div
      v-if="!isAuthed"
      className="text-white flex-grow-1 d-flex justify-content-center align-items-start"
    >
      <div class="w-25">You're not logged in</div>
    </div>
    <div v-else>
      <div class="w-100 container-fluid py-5">
        <div class="row mb-3">
          <div class="row-12">
            <h3 class="display-5 fw-bold fs-2 ms-5 mb-5">
              {{ fullName.slice(0, 1).toUpperCase() + fullName.slice(1) }}'s Profile
            </h3>
          </div>
        </div>
        <div class="border-0 card rounded-3 overflow-hidden w-100">
          <div
            className="row g-1 h-100 align-items-stretch justify-content-between d-flex gap-3 bg-dark"
          >
            <RouterLink
              :to="{ name: 'playlist-user', params: { id: t.id, userId: props.id} }"
              class="side-link2 text-decoration-none text-reset col-auto d-flex align-items-center gap-3 playlist-tile text-decoration-none text-reset rounded-3"
              active-class="is-active"
              exact-active-class="is-active"
              v-for="t in myPlaylists"
              :key="t.id"
              style="width: 450px; background-color: #404040"
            >
              <img :src="getCover(t)" height="104px" />
              <h4
                className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5 mt-1"
              >
                {{ t.name }}
              </h4>
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { setToken, token } from '@/stores/auth'
import { useUserStore, type MeDto, type UserPublicDto } from '@/stores/user'
import { usePlaylistStore } from '@/stores/playlist'
import { storeToRefs } from 'pinia'
const props = defineProps<{ id: number }>()
const isAuthed = computed(() => !!token.value)
const userStore = useUserStore()
const playlistStore = usePlaylistStore()
const { byId, users } = storeToRefs(userStore)
function getCover(t: any) {
  return t.coverUrl
}
onMounted(() => {
  userStore.getUser(props.id)
})
onMounted(async () => {
  if (!users.value.length) await userStore.getUsers()
})
watch(
  () => props.id,
  (id) => {
    if (!users.value.some((u) => u.id === id)) userStore.getUser(id)
  },
)

const fullName = computed(() => byId.value[props.id]?.fullName ?? '...')
onMounted(async () => {
  await playlistStore.fetchUserPlaylists(props.id)

})
onMounted(async () => {
  await playlistStore.fetchUserPlaylistsWithSongs(props.id)
})
onMounted(() => {
  // If userStore.user is null, create an object first, then set id
  (userStore.user ??= {} as MeDto).id = props.id
})
const { myPlaylists } = storeToRefs(playlistStore)
</script>
<style></style>
