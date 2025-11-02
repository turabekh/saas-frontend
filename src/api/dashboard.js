import { api } from 'boot/axios'

export const dashboardAPI = {
  async getStats() {
    const response = await api.get('/dashboard/stats')
    return response.data
  },

  async getActivityChart(days = 7) {
    const response = await api.get('/dashboard/activity-chart', {
      params: { days },
    })
    return response.data
  },
}
