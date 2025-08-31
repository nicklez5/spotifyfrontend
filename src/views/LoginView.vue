<template>
  <div className="min-vh-100 container ">

  <form className="card w-50 rounded-5" @submit.prevent="onSubmit">
  <div className="my-2">
     <img src="../../../images/spotify_logo.png" class="d-block mx-auto " style="width:180px;height:auto;"/>
     <h1 className="text-center  fw-bold text-white mb-4">Spotify</h1>
  </div>
  <div className="d-flex flex-column  ">
  <input v-model="email" type="email" required className="py-2 rounded-5 " placeholder=" Email"/>
  <input v-model="password" type="password" required className="py-2 mt-3" placeholder=" Password"/>
  </div>
  <button :disabled="loading" className="py-2 mt-3 btn btn-spotify w-100">{{  loading ? "Logging in..." : "Sign in" }}</button>
  <p v-if="error" className="error text-center">{{ error }}</p>
  </form>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/services/api';
import { setToken } from '@/stores/auth';
const email = ref('')
const password = ref('')
const loading = ref(false);
const error = ref('');
const router = useRouter();
const onSubmit = async() => {
  loading.value = true; error.value = '';
  try{
    const {data} = await api.post("/users/login" , {email : email.value, password: password.value})
    setToken(data.token);
    router.push({name: "home"})
  }catch(e){
    error.value = e?.response?.data?.message ?? "Login failed";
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
form{ background-color:black}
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
