<template>
  <div className="d-flex min-vh-100">

    <div v-if="!isAuthed" className="text-white flex-grow-1 d-flex justify-content-center align-items-start">
    <div class="w-25">
            You’re not logged in
    </div>

    </div>
    <div v-else>
      <div className="w-100 container-fluid py-1" >
      <div className="d-flex align-items-end justify-content-end dropdown">
        <button className="btn btn-secondary dropdown-toggle rounded-5 bg-black border-0" type="button" data-bs-toggle="dropdown"  aria-expanded="false">
          <img src="../../images/profilepic.jpg" height="40px" width="70px" class="rounded-circle"/>
          <span className="fw-bold pe-4 ps-1">{{ userProfile?.fullName }}</span>
        </button>
        <ul class="dropdown-menu dropdown-menu-end dropdown-menu-dark bg-black border-0 shadow ">
          <li><a href="/users" class="text-white text-decoration-none dropdown-item">Other Users</a></li>
          <li><a href="/users" class="text-white  text-decoration-none dropdown-item">Settings</a></li>
          <li><button @click="logout" class="text-white text-decoration-none dropdown-item ">Logout</button></li>
        </ul>
      </div>
      <div class="row mb-3">
        <div class="row-12">
          <h3 class="display-5 fw-bold m-0 mb-1 fs-2">Good Evening</h3>
        </div>
      </div>

      <div class="border-0 card rounded-3 overflow-hidden w-100">
        <div className="row g-1 h-100 align-items-stretch justify-content-between d-flex gap-3 bg-dark " style="">
          <div className="col-auto d-flex " style="width: 450px; background-color:#404040">
            <img src="../../images/en.jpg" height="104px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5">Release Radar</h4>
          </div>
          <div className="col-auto d-flex" style="width: 450px; background-color: #404040">
            <img src="../../images/eng.jpg" height="104px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5">Crimestown</h4>
          </div>
          <div className="col-auto d-flex " style="width: 450px; background-color: #404040">
            <img src="../../images/discover-weekly.png" height="104px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5">Discover weekly</h4>
          </div>
        </div>
        <div className="row g-1 h-100 align-items-stretch justify-content-between d-flex gap-3 bg-dark pt-3" style="">
          <div className="col-auto d-flex " style="width: 450px; background-color:#404040">
            <img src="../../images/en1.jpg" height="104px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5">Daily Mix</h4>
          </div>
          <div className="col-auto d-flex" style="width: 450px; background-color: #404040">
            <img src="../../images/en2.jpg" height="104px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5">Daily Mix 2</h4>
          </div>
          <div className="col-auto d-flex " style="width: 450px; background-color: #404040">
            <img src="../../images/eng3.jpg" height="104px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5">Farewell</h4>
          </div>
        </div>
      </div>
      <div class="text-white flex-grow-1 d-flex justify-content-start align-items-start bg-dark p-0">
        <h2 className="display-5 fw-bold m-0 mb-1 fs-2 mt-4 ">Made for you</h2>
      </div>
      <div class="border-0 card rounded-0 overflow-hidden w-100">
        <div class="row g-1 h-100  d-flex gap-3 bg-dark ">
           <div className="col-auto d-flex flex-column " style="width: 250px;">
            <img src="../../images/en.jpg" height="204px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5 mt-1">Release Radar</h4>
          </div>
          <div className="col-auto d-flex flex-column" style="width: 250px; ">
            <img src="../../images/eng.jpg" height="204px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5 mt-1">Crimestown</h4>
          </div>
          <div className="col-auto d-flex flex-column" style="width: 250px">
            <img src="../../images/discover-weekly.png" height="204px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5">Discover weekly</h4>
          </div>
          <div className="col-auto d-flex flex-column " style="width: 250px;">
            <img src="../../images/en1.jpg" height="204px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5">Daily Mix</h4>
          </div>
          <div className="col-auto d-flex flex-column " style="width: 250px; ">
            <img src="../../images/en2.jpg" height="204px"/>
            <h4 className="text-nowrap text-center align-items-center d-flex  h-100 ps-4 text-white fs-5">Daily Mix 2</h4>
          </div>
        </div>
      </div>
    </div>
    </div>
  </div>

</template>

<script setup lang="ts">
import { ref , computed, onMounted} from 'vue';
import { useRouter } from 'vue-router';
import { setToken,token } from '@/stores/auth';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import MusicPlayer from './MusicPlayer.vue';
import api from '@/services/api';
type UserDto = {id: String; fullName: String; email: String; }
const userProfile = ref<UserDto>();
const loading = ref(false);
const error = ref<unknown>(null);
const activeLink = ref('home')
const router = useRouter();
const isAuthed = computed(() => !!token.value)

function logout() {
  setToken(null);
  router.push({name: "login"});
};
async function loadProfile() {
  loading.value = true;
  error.value = null;
  try{
    const {data} = await api.get<UserDto>('/users/info')
    userProfile.value = data;
  }catch(e){
    error.value = e;
  }finally{
    loading.value = false;
  }
}
onMounted(loadProfile);
</script>
<style scoped>
.navbar{
  background-color: rgba(0, 0, 0, 0.973);
}
.nav-link{
  font-family: sans-serif;
  padding: 7px;
  display: block;
  text-decoration: none;
}
.nav-link.active{
  background: rgba(68, 68, 68, 0.425);
  font-weight: normal;
  padding: 7px;
}
.nav-link:hover{
   background-color: rgb(68, 68, 68);
}

.dropdown-menu.bg-black .dropdown-item:hover {
  background:#343a40;
  color:#fff;
}

</style>
