import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUIStore = defineStore('ui', () => {
  // State
  const leftDrawerOpen = ref(false)
  const darkMode = ref(localStorage.getItem('darkMode') === 'true')

  // Actions
  function toggleLeftDrawer() {
    leftDrawerOpen.value = !leftDrawerOpen.value
  }

  function toggleDarkMode() {
    darkMode.value = !darkMode.value
    localStorage.setItem('darkMode', darkMode.value)
  }

  return {
    leftDrawerOpen,
    darkMode,
    toggleLeftDrawer,
    toggleDarkMode,
  }
})
