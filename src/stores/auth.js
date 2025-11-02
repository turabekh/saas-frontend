import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authAPI } from 'src/api/auth'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref(null)
  const token = ref(localStorage.getItem('access_token'))
  const refreshToken = ref(localStorage.getItem('refresh_token'))
  const loading = ref(false)
  const initialized = ref(false)

  // Getters
  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isSuperAdmin = computed(() => user.value?.is_superadmin ?? false)
  const userInitials = computed(() => {
    if (!user.value) return ''
    return user.value.username.substring(0, 2).toUpperCase()
  })

  // Actions
  async function login(credentials) {
    loading.value = true
    try {
      const tokens = await authAPI.login(credentials)
      setTokens(tokens)
      await fetchUser()
      return { success: true }
    } catch (error) {
      console.error('Login failed:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Login failed',
      }
    } finally {
      loading.value = false
    }
  }

  async function register(data) {
    loading.value = true
    try {
      await authAPI.register(data)
      // Auto-login after registration
      return await login({
        username: data.username,
        password: data.password,
      })
    } catch (error) {
      console.error('Registration failed:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Registration failed',
      }
    } finally {
      loading.value = false
    }
  }

  async function fetchUser() {
    if (!token.value) {
      initialized.value = true
      return { success: false }
    }

    try {
      user.value = await authAPI.getMe()
      initialized.value = true
      return { success: true }
    } catch (error) {
      console.error('Failed to fetch user:', error)
      // Only logout if it's an auth error (401)
      if (error.response?.status === 401) {
        await logout()
      }
      initialized.value = true
      return { success: false }
    }
  }

  async function initialize() {
    if (initialized.value) return
    await fetchUser()
  }

  async function changePassword(currentPassword, newPassword) {
    try {
      await authAPI.changePassword(currentPassword, newPassword)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Password change failed',
      }
    }
  }

  async function updateEmail(newEmail, password) {
    try {
      user.value = await authAPI.updateEmail(newEmail, password)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Email update failed',
      }
    }
  }

  async function updateUsername(newUsername) {
    try {
      user.value = await authAPI.updateUsername(newUsername)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Username update failed',
      }
    }
  }

  async function requestPasswordReset(email) {
    try {
      await authAPI.requestPasswordReset(email)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Request failed',
      }
    }
  }

  async function logout() {
    user.value = null
    token.value = null
    refreshToken.value = null
    initialized.value = false
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('current_tenant')
  }

  function setTokens(tokens) {
    token.value = tokens.access_token
    refreshToken.value = tokens.refresh_token
    localStorage.setItem('access_token', tokens.access_token)
    localStorage.setItem('refresh_token', tokens.refresh_token)
  }

  return {
    // State
    user,
    token,
    loading,
    initialized,
    // Getters
    isAuthenticated,
    isSuperAdmin,
    userInitials,
    // Actions
    login,
    register,
    logout,
    fetchUser,
    initialize,
    setTokens,
    changePassword,
    updateEmail,
    updateUsername,
    requestPasswordReset,
  }
})
