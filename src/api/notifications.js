import { api } from 'boot/axios'

export const notificationsAPI = {
  async getNotifications(params = {}) {
    const response = await api.get('/notifications', { params })
    return response.data
  },

  async getUnreadCount() {
    const response = await api.get('/notifications/unread-count')
    return response.data
  },

  async markAsRead(notificationIds) {
    const response = await api.post('/notifications/mark-read', {
      notification_ids: notificationIds,
    })
    return response.data
  },

  async markAllAsRead() {
    const response = await api.post('/notifications/mark-all-read')
    return response.data
  },

  async deleteNotification(notificationId) {
    await api.delete(`/notifications/${notificationId}`)
  },

  async getPreferences() {
    const response = await api.get('/notifications/preferences')
    return response.data
  },

  async updatePreferences(data) {
    const response = await api.patch('/notifications/preferences', data)
    return response.data
  },
}
