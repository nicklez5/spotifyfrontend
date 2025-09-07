<template>
  <div class="cover-uploader">
    <label class="cover-picker">
      <input
        type="file"
        accept="image/png,image/jpeg"
        @change="onFile"
        class="sr-only"
      />
      <div v-if="previewUrl || coverUrl" class="cover-preview">
        <img :src="previewUrl || coverUrl!" alt="Playlist cover" />
      </div>
      <div v-else class="cover-placeholder">+</div>
    </label>
    <div class="actions">
      <button class="btn" :disabled="!file || saving" @click="save">Save cover</button>
      <button class="btn btn-ghost" v-if="previewUrl" :disabled="saving" @click="clear">
        Cancel
      </button>
    </div>
    <small v-if="error" class="text-danger">{{ error }}</small>
  </div>
</template>
<script setup lang="ts">
import {ref, onBeforeUnmount, watch} from 'vue'
import { usePlaylistStore } from '@/stores/playlist';
const props = defineProps<{
  playlistId: number
  coverUrl?: string | null
}>()
const emit = defineEmits<{ (e: 'updated', newUrl: string | null): void }>()

const store = usePlaylistStore()

const file = ref<File | null>(null)
const previewUrl = ref<string | null>(null)
const saving = ref(false)
const error = ref<string | null>(null)

function revoke() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = null
}

function onFile(e: Event) {
  error.value = null
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  if (!f) return
  // match your backend checks (PNG/JPEG, <= 5MB)
  if (!['image/png', 'image/jpeg'].includes(f.type)) {
    error.value = 'Only PNG/JPEG allowed'
    return
  }
  if (f.size > 5 * 1024 * 1024) {
    error.value = 'Max size is 5MB'
    return
  }
  file.value = f
  revoke()
  previewUrl.value = URL.createObjectURL(f)
}
async function save() {
  if (!file.value) return
  saving.value = true
  error.value = null
  try {
    const newUrl = await store.uploadCover(props.playlistId, file.value)
    if (newUrl) {
      const bust = (newUrl.includes('?') ? '&' : '?') + 'cb=' + Date.now()
      emit('updated', newUrl + bust)   // tell parent about the new URL
    }
    clear()
    //await store.fetchPlaylist(props.playlistId)
  } catch (e: any) {
    error.value = e?.message ?? 'Failed to upload cover'
  } finally {
    saving.value = false
  }
}
function clear() {
  file.value = null
  revoke()
}
onBeforeUnmount(revoke)
</script>
<style scoped>
.cover-uploader { display: grid; gap: .5rem; }
.cover-picker { display: inline-block; cursor: pointer; }
.cover-preview { width: 180px; height: 180px; border-radius: 8px; overflow: hidden; }
.cover-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cover-placeholder {
  width: 180px; height: 180px;
  border-radius: 8px; background: #3a3f44;
  color: #bbb; display: grid; place-items: center; font-size: 3rem;
}
.btn { padding: .5rem .8rem; border-radius: 6px; border: 1px solid #555; background:#222; color:#fff; }
.btn:disabled { opacity: .6; cursor: not-allowed; }
.btn-ghost { background: transparent; }
.text-danger { color: #ff6b6b; }
.sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
</style>
