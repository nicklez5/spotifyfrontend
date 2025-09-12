<template>
  <div class="container min-vh-100">
  <form class="card w-50 rounded-5 shadow-sm" @submit.prevent="submit">
  <div class="my-2">
    <img src="../../public/images/spotify_logo.png" class="d-block mx-auto" style="width:140px;height:auto;"/>
     <h1 className="text-center fw-bold text-white mb-4">Spotify</h1>
  </div>
  <div className=" ">
    <h1 className=" py-2 fw-bold text-white text-center fs-4 ">Reset Password</h1>
  </div>
  <div className="d-flex flex-column">
  </div>
    <input v-model="password" type="password" required className="py-2 " placeholder="Enter Password" />
    <input v-model="confirm" type="password" required className="py-2 " placeholder="Confirm Password" />
    <button :disabled="loading" className="p-2 mt-3 btn btn-spotify w-100">{{ loading ? 'Resetting…' : 'Reset account' }}</button>
    <div className="mt-1">
     <p className="text-white text-center">Already on spotify? <span className="fs-6 fw-bold"><RouterLink to="/login">Log in</RouterLink></span></p>
    </div>
    <p v-if="err" class="error">{{ err }}</p>

  </form>
  </div>
</template>
<script setup lang="ts">
import api from '@/services/api';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
const route = useRoute();
const token = computed(() => route.query.token as string || '');
const password = ref('');
const confirm = ref('');
const msg = ref('');
const err = ref('');
const loading = ref(false);

const submit = async () => {
  if (password.value !== confirm.value) { err.value = 'Passwords do not match'; return; }
  loading.value = true; err.value = ''; msg.value = '';
  try {
    await api.post('/auth/reset', { token: token.value, password: password.value });
    msg.value = 'Password updated. You may now sign in.';
  } catch (e:any) {
    err.value = e?.response?.data?.message ?? 'Reset link is invalid or expired.';
  } finally { loading.value = false; }
};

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
