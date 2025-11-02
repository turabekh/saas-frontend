import { api } from 'boot/axios'

export const auditLogsAPI = {
  async getLogs(params = {}) {
    const response = await api.get('/audit/logs', { params })
    return response.data
  },

  async getCount(params = {}) {
    const response = await api.get('/audit/count', { params })
    return response.data
  },

  async getStats(days = 7) {
    const response = await api.get('/audit/stats', {
      params: { days },
    })
    return response.data
  },

  async getAllLogs(params = {}) {
    const response = await api.get('/audit/logs/all', { params })
    return response.data
  },
}
