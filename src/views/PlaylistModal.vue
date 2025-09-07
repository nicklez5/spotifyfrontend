<template>
  <transition name="modal-fade">
    <div v-if="isVisible" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content">
        <button class="close-button" @click="closeModal">X</button>
        <slot></slot>
      </div>
    </div>
  </transition>
</template>
<script setup lang="ts">
import {ref } from "vue";
const isVisible = ref(false);
function openModal() {
  isVisible.value = true;
}
function closeModal() {
  isVisible.value = false;
}
defineExpose({
  openModal,
  closeModal
})
</script>
<style scoped>
  .modal-overlay {
  position: fixed;
  top: 0;
  left: 0;                /* Cover full screen */
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);  /* dark overlay */
  display: flex;
  justify-content: center; /* center horizontally */
  align-items: center;     /* center vertically */
  z-index: 101;
}

.modal-content {
  background: rgb(57, 57, 57);
  padding: 20px 30px;
  border-radius: 18px;
  width: 550px;            /* fixed width for form */
  max-width: 90%;          /* responsive on smaller screens */
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  position: relative;
}

.close-button {
  position: absolute;
  top: 10px;
  right: 10px;
  background: none;
  border: none;
  font-size: 1.4em;
  cursor: pointer;
}

</style>
