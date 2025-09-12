<template>
  <div class="container d-flex justify-content-center align-items-center">
    <form class="card w-75 rounded-5 shadow-sm" @submit.prevent="onSubmit">
      <div class="mt-2">
        <img src="../../public/images/spotify_logo.png" class="d-block mx-auto" style="width:140px; height:auto;"/>
        <h1 class="text-center fw-bold text-white mb-4 display-5">Spotify Settings</h1>
      </div>
      <div>
        <h1 className="py-1 fw-bold text-white text-center fs-6">Update Personal Information</h1>
      </div>
      <div class="d-flex flex-column">
        <input v-model="name" required className="py-2" placeholder=" Update Username"/>
      </div>
      <input v-model="email" type="email" required className="py-2" placeholder=" Enter email"/>
      <input v-model="password" type="password" required className="py-2" placeholder=" Enter password"/>

      <button :disabled="loading" className="p-2 mt-3 btn btn-spotify w-100">{{  loading ? 'Updating...' : 'Update account'  }}</button>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="message !== ''" class="text-success" >{{ message }}</p>
    </form>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import {useRouter} from 'vue-router'
import api from '@/services/api';

const name = ref('');
const email = ref('')
const password = ref('')
const loading = ref(false);
const error = ref('')
const message = ref('')
const router = useRouter();
const onSubmit = async() => {
  loading.value = true;
  error.value = ''
  try{
    await api.put('/users/update', null,{
      params: {
        fullName: name.value,
        password: password.value,
        email : email.value
      }
    })
    message.value = 'Updated successfully';
    //router.push({name: "home"});
  }catch(e : any){
    error.value = e?.response?.data?.message ?? "Username already taken"
  }finally{
    loading.value = false;
  }
}
</script>
<style scoped>
:root{
  --spotify-green:#1DB954;
  --bg:#000;
  --panel:#121212;
  --stroke:#2a2a2a;
  --muted:#8a8a8a;
}
.card { max-width: 600px; margin: 2rem auto; display:grid; gap:.75rem; padding: 45px;}
.error { color: #c00; }
form{
  background-color:black;
}
input{
   background:#0e0e0e; color:#fff; border:1px solid var(--stroke);
  border-radius: 9999px; padding:.75rem 1rem;
}
input::placeholder{ color: var(--muted); }
input:focus{
  box-shadow: 0 0 0 .2rem rgba(29,185,84,.15);
  border-color: var(--spotify-green);
}
.btn-spotify{
  background: linear-gradient(90deg, #1ed760 0%, #1db954 100%);
  border:none; color:#0b0b0b; font-weight:700; border-radius:9999px;
}
.btn-spotify:disabled{ opacity:.75; }
</style>
