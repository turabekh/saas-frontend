import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { auditLogsAPI } from 'src/api/auditLogs'

export const useAuditLogStore = defineStore('auditLog', () => {
  // State
  const logs = ref([])
  const stats = ref({})
  const totalCount = ref(0)
  const loading = ref(false)

  // Getters
  const logsByAction = computed(() => {
    const grouped = {}
    logs.value.forEach((log) => {
      if (!grouped[log.action]) {
        grouped[log.action] = []
      }
      grouped[log.action].push(log)
    })
    return grouped
  })

  const logsByResourceType = computed(() => {
    const grouped = {}
    logs.value.forEach((log) => {
      if (!grouped[log.resource_type]) {
        grouped[log.resource_type] = []
      }
      grouped[log.resource_type].push(log)
    })
    return grouped
  })

  // Actions
  async function fetchLogs(params = {}) {
    loading.value = true
    try {
      const data = await auditLogsAPI.getLogs(params)
      logs.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch audit logs:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch logs',
      }
    } finally {
      loading.value = false
    }
  }

  async function fetchCount(params = {}) {
    try {
      const response = await auditLogsAPI.getCount(params)
      totalCount.value = response.count
      return { success: true, count: response.count }
    } catch (error) {
      console.error('Failed to fetch log count:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch count',
      }
    }
  }

  async function fetchStats(days = 7) {
    loading.value = true
    try {
      const data = await auditLogsAPI.getStats(days)
      stats.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch audit stats:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch stats',
      }
    } finally {
      loading.value = false
    }
  }

  function getActionIcon(action) {
    const icons = {
      login: 'login',
      logout: 'logout',
      create: 'add_circle',
      read: 'visibility',
      update: 'edit',
      delete: 'delete',
      upload: 'cloud_upload',
      download: 'cloud_download',
      invite: 'mail',
      accept: 'check_circle',
      reject: 'cancel',
    }
    return icons[action.toLowerCase()] || 'info'
  }

  function getActionColor(action) {
    const colors = {
      login: 'primary',
      logout: 'grey',
      create: 'positive',
      read: 'info',
      update: 'warning',
      delete: 'negative',
      upload: 'purple',
      download: 'blue',
      invite: 'orange',
      accept: 'positive',
      reject: 'negative',
    }
    return colors[action.toLowerCase()] || 'grey'
  }

  function getStatusColor(status) {
    const colors = {
      success: 'positive',
      failed: 'negative',
      error: 'negative',
      pending: 'warning',
    }
    return colors[status.toLowerCase()] || 'grey'
  }

  return {
    logs,
    stats,
    totalCount,
    loading,
    logsByAction,
    logsByResourceType,
    fetchLogs,
    fetchCount,
    fetchStats,
    getActionIcon,
    getActionColor,
    getStatusColor,
  }
})
