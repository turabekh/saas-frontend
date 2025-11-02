import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from 'boot/axios'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref(null)
  const token = ref(localStorage.getItem('access_token'))
  const refreshToken = ref(localStorage.getItem('refresh_token'))
  const loading = ref(false)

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
      const response = await api.post('/auth/login', credentials)
      setTokens(response.data)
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
      await api.post('/auth/register', data)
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
    if (!token.value) return

    try {
      const response = await api.get('/auth/me')
      user.value = response.data
    } catch (error) {
      console.error('Failed to fetch user:', error)
      await logout()
    }
  }

  async function updatePassword(currentPassword, newPassword) {
    try {
      await api.post('/auth/password-change', {
        current_password: currentPassword,
        new_password: newPassword,
      })
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Password change failed',
      }
    }
  }

  async function requestPasswordReset(email) {
    try {
      await api.post('/auth/password-reset-request', { email })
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
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }

  function setTokens(tokens) {
    token.value = tokens.access_token
    refreshToken.value = tokens.refresh_token
    localStorage.setItem('access_token', tokens.access_token)
    localStorage.setItem('refresh_token', tokens.refresh_token)
  }

  // Initialize user on store creation
  if (token.value) {
    fetchUser()
  }

  return {
    // State
    user,
    token,
    loading,
    // Getters
    isAuthenticated,
    isSuperAdmin,
    userInitials,
    // Actions
    login,
    register,
    logout,
    fetchUser,
    setTokens,
    updatePassword,
    requestPasswordReset,
  }
})
