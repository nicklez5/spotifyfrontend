<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { Modal } from 'bootstrap'
import axios from 'axios'

const modalEl = ref(null)
let bsModal

// public API for parent (open/close)
function open ()  { bsModal.show() }
function close () { bsModal.hide() }
defineExpose({ open, close })

// form state
const form = reactive({ name: '' })
const loading = ref(false)
const errors  = reactive({ name: '', server: '' })

function reset () {
  form.title = '';
  loading.value = false
  errors.title = ''; errors.server = ''
}

onMounted(() => {
  bsModal = new Modal(modalEl.value, { backdrop: 'static', keyboard: false }) // prevent accidental close while submitting
  modalEl.value.addEventListener('hidden.bs.modal', reset)
})
onBeforeUnmount(() => {
  modalEl.value?.removeEventListener('hidden.bs.modal', reset)
  bsModal?.dispose()
})

async function submit () {
  // simple client validation
  errors.title = ''
  if (!form.title.trim()) {
    errors.title = 'Title is required'
    return
  }

  loading.value = true
  try {
    // submit to your API
    await api.post('/api/playlists', {
      name: form.title,
    })
    close() // hide on success
    // optionally emit an event so parent can refresh
    // emit('created')  <-- add defineEmits if you use this
  } catch (e) {
    errors.server = e.response?.data?.message || 'Failed to create playlist'
  } finally {
    loading.value = false
  }
}
</script>
