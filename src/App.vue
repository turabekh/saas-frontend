<template>
  <div v-if="!authStore.initialized" class="flex flex-center" style="height: 100vh">
    <q-spinner color="primary" size="50px" />
  </div>
  <router-view v-else />
</template>

<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from 'stores/auth'

const authStore = useAuthStore()

onMounted(async () => {
  // Initialize auth on app mount
  if (!authStore.initialized) {
    await authStore.initialize()
  }
})
</script>
