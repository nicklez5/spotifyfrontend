<template>
  <div className="d-flex min-vh-100">
    <div
      v-if="!isAuthed"
      className="text-white flex-grow-1 d-flex justify-content-center align-items-start"
    >
      <div class="w-25 pt-5 mt-5 fs-5 me-4" >You’re not logged in</div>
    </div>
    <div v-else class="w-100">

      <div className="w-100 container-fluid py-1">
        <div className="d-flex align-items-end justify-content-end dropdown">
          <button
            className="btn btn-secondary dropdown-toggle rounded-5 bg-black border-0"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <img
              src="../../public/images/profilepic.jpg"
              height="40px"
              width="70px"
              class="rounded-circle"
            />
            <span className="fw-bold pe-4 ps-1">{{ userProfile?.fullName }}</span>
          </button>
          <ul class="dropdown-menu dropdown-menu-end dropdown-menu-dark bg-black border-0 shadow">
            <li>
              <a href="/users" class="text-white text-decoration-none dropdown-item">Other Users</a>
            </li>
            <li>
              <a href="/settings" class="text-white text-decoration-none dropdown-item">Settings</a>
            </li>
            <li>
              <button @click="logout" class="text-white text-decoration-none dropdown-item">
                Logout
              </button>
            </li>
          </ul>
        </div>
        <div class="row mb-3">
          <div class="row-12">
            <h3 class="display-5 fw-bold m-0 mb-1 fs-2">Good Evening</h3>
          </div>
        </div>
        <p>
        <FontAwesomeIcon v-if="status === 'loading'" :icon="faSpinner" spin />

        <FontAwesomeIcon v-if="status === 'success'" :icon="faCircleCheck" class="text-primary"/>
        </p>
        <div class="border-0 card rounded-3 overflow-hidden w-100">
          <div
            className="row g-1 h-100 align-items-stretch justify-content-between d-flex gap-3 bg-dark "
            style=""
          >
            <RouterLink
              :to="{ name: 'playlist', params: { id: t.id } }"
              class="side-link2 text-decoration-none text-reset col-auto d-flex align-items-center gap-3 playlist-tile text-decoration-none text-reset rounded-3"
              active-class="is-active"
              exact-active-class="is-active"
              v-for="t in myPlaylists"
              :key="t.id"
              style="width: 450px; background-color: #404040"
            >
              <img :src="getCover(t)" height="104px" />

              <h4
                className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5"
              >
                {{ t.name }}
              </h4>
            </RouterLink>
            <RouterLink
              :to="{ name: 'users' }"
              class="side-link2 text-decoration-none text-reset col-auto d-flex align-items-center gap-3 playlist-tile text-decoration-none text-reset rounded-3"
              active-class="is-active"
              exact-active-class="is-active"
              style="width: 450px; background-color: #404040"
            >

                <img src="../../public/images/eng.jpg" height="104px" />
                <h4
                  className="text-nowrap text-center justify-content-center align-items-center d-flex  h-100 ps-4 text-white fs-5"
                >
                  Other Users
                </h4>

            </RouterLink>
          </div>
        </div>
        <div
          class="text-white flex-grow-1 d-flex justify-content-start align-items-start bg-dark p-0"
        >
          <h2 className="display-5 fw-bold m-0 mb-1 fs-2 mt-4 ">Made for you</h2>
        </div>
        <div class="border-0 card rounded-0 overflow-hidden w-100">
          <div class="row g-1 h-100 d-flex gap-3 bg-dark">
            <RouterLink
              :to="{ name: 'playlist', params: { id: t.id } }"
              class="side-link2 flex-column text-decoration-none text-reset col-auto d-flex align-items-center gap-3 playlist-tile text-decoration-none text-reset rounded-3"
              active-class="is-active"
              exact-active-class="is-active"
              v-for="t in myPlaylists"
              :key="t.id"
              style="width: 250px"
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { setToken, token } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faMagnifyingGlass, faSpinner, faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import MusicPlayer from './MusicPlayer.vue'
import { usePlaylistStore } from '@/stores/playlist'
import { storeToRefs } from 'pinia'
import api from '@/services/api'
type UserDto = { id: String; fullName: String; email: String }
const userProfile = ref<UserDto>()
const loading = ref(false)
const error = ref<unknown>(null)
const playlistStore = usePlaylistStore()
const { myPlaylists, status } = storeToRefs(playlistStore)

const userStore = useUserStore()
const { users } = storeToRefs(userStore)
const activeLink = ref('home')
const router = useRouter()
const isAuthed = computed(() => !!token.value)
onMounted(async () => {
  await userStore.getUsers()
  await playlistStore.fetchMyPlaylists();
})
function getCover(t: any) {
  return t.coverUrl
}
function logout() {
  setToken(null)
  router.push({ name: 'login' })
}
async function loadProfile() {
  loading.value = true
  error.value = null
  try {
    const { data } = await api.get<UserDto>('/users/info')
    userProfile.value = data
  } catch (e) {
    error.value = e
  } finally {
    loading.value = false
  }
}
onMounted(loadProfile)
</script>
<style scoped>
.navbar {
  background-color: rgba(0, 0, 0, 0.973);
}
.nav-link {
  font-family: sans-serif;
  padding: 7px;
  display: block;
  text-decoration: none;
}
.nav-link.active {
  background: rgba(68, 68, 68, 0.425);
  font-weight: normal;
  padding: 7px;
}
.nav-link:hover {
  background-color: rgb(68, 68, 68);
}

.dropdown-menu.bg-black .dropdown-item:hover {
  background: #343a40;
  color: #fff;
}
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
