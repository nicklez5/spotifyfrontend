<template>
  <div class="body">
    <header v-if="!isAuthed" class="nav gap-5 d-flex justify-content-between">
      <nav class="navbar navbar-expand-lg navbar-dark bg-black border-bottom w-100">
        <a class="navbar-brand ms-4 fs-3" href="/">
          <img src="../public/images/spotify_logo.png" style="height: 65px; width: 65px" class="bg-dark" /> Home
        </a>
        <button
          class="navbar-toggler"
          type="button"
          data-toggle="collapse"
          data-target="#navbarNavAltMarkup"
          aria-controls="navbarNavAltMarkup"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse d-flex justify-content-end me-4" id="navbarNavAltMarkup">
          <div class="navbar-nav">
            <a class="nav-item nav-link" href="/login">Log in</a>
            <a class="nav-item nav-link" href="/signup">Signup</a>
          </div>
        </div>
      </nav>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { token, setToken } from '@/stores/auth'
import { computed } from 'vue'

const router = useRouter()
const isAuthed = computed(() => !!token.value)

function logout() {
  setToken(null)
  router.push({ name: 'login' })
}
</script>

<style scoped>
.title {
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    Oxygen,
    Ubuntu,
    Cantarell,
    'Open Sans',
    'Helvetica Neue',
    sans-serif;
}

.nav a {
  color: rgb(1, 160, 1);
}
.body {
  background-color: rgba(0, 0, 0, 0.868);
  background-size: cover;
}
main {
  padding: 0rem;
}
</style>
