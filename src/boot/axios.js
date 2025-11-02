import { boot } from 'quasar/wrappers'
import axios from 'axios'
import { useAuthStore } from 'stores/auth'
import { Notify } from 'quasar'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export default boot(({ app, router }) => {
  // Request interceptor - add auth token
  api.interceptors.request.use(
    (config) => {
      const authStore = useAuthStore()
      if (authStore.token) {
        config.headers.Authorization = `Bearer ${authStore.token}`
      }
      return config
    },
    (error) => {
      return Promise.reject(error)
    },
  )

  // Response interceptor - handle errors
  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const authStore = useAuthStore()
      const originalRequest = error.config

      // Handle 401 Unauthorized
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true

        // Clear auth and redirect to login
        await authStore.logout()

        // Only show notification if not already on login page
        if (router.currentRoute.value.name !== 'login') {
          Notify.create({
            type: 'negative',
            message: 'Session expired. Please login again.',
          })
          router.push({
            name: 'login',
            query: { redirect: router.currentRoute.value.fullPath },
          })
        }
      }

      // Handle 403 Forbidden
      if (error.response?.status === 403) {
        Notify.create({
          type: 'negative',
          message: 'You do not have permission to perform this action.',
        })
      }

      // Handle 500 Server Error
      if (error.response?.status >= 500) {
        Notify.create({
          type: 'negative',
          message: 'Server error. Please try again later.',
        })
      }

      return Promise.reject(error)
    },
  )

  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api
})

export { api }
