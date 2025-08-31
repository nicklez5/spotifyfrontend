<template>
  <div class="body">
  <header v-if="!isAuthed" class="nav gap-5 d-flex justify-content-between ">
  <RouterLink to="/" className="fs-5 text-white">Home</RouterLink>
  <RouterLink to="/login" className="fs-5 text-white">Log in</RouterLink>
  <RouterLink to="/signup" className="fs-5 text-white">Signup</RouterLink>
  </header>
  
  <main>
    <RouterView />
  </main>
  </div>
</template>

<script setup >
import {ref} from "vue";
import { useRouter } from 'vue-router'
import { token, setToken} from "@/stores/auth";
import { computed } from "vue";

const router = useRouter()
const isAuthed = computed(() => !!token.value)

function logout(){
  setToken(null);
  router.push({name: "login"});};
</script>



<style scoped>
.title{ font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;}
.nav {display: flex; gap:1rem; padding: 1rem; }
.nav a{
  color: green;
}
.body{
  background-color: rgba(0, 0, 0, 0.868); background-size:cover;
}
main{padding: 1rem;}
</style>
