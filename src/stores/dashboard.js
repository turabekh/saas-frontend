import { defineStore } from 'pinia'
import { ref } from 'vue'
import { dashboardAPI } from 'src/api/dashboard'

export const useDashboardStore = defineStore('dashboard', () => {
  // State
  const stats = ref({
    total_users: 0,
    total_files: 0,
    total_storage: 0,
    pending_invitations: 0,
    recent_activity: 0,
    new_users_this_month: 0,
  })
  const activityChartData = ref([])
  const loading = ref(false)

  // Actions
  async function fetchStats() {
    loading.value = true
    try {
      const data = await dashboardAPI.getStats()
      stats.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch stats',
      }
    } finally {
      loading.value = false
    }
  }

  async function fetchActivityChart(days = 7) {
    loading.value = true
    try {
      const response = await dashboardAPI.getActivityChart(days)
      activityChartData.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      console.error('Failed to fetch activity chart:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch chart data',
      }
    } finally {
      loading.value = false
    }
  }

  function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  return {
    stats,
    activityChartData,
    loading,
    fetchStats,
    fetchActivityChart,
    formatBytes,
  }
})
