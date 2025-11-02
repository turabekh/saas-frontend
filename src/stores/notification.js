import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { notificationsAPI } from 'src/api/notifications'

export const useNotificationStore = defineStore('notification', () => {
  // State
  const notifications = ref([])
  const unreadCount = ref(0)
  const preferences = ref(null)
  const loading = ref(false)

  // Getters
  const unreadNotifications = computed(() => {
    return notifications.value.filter((n) => !n.read)
  })

  const readNotifications = computed(() => {
    return notifications.value.filter((n) => n.read)
  })

  const sortedNotifications = computed(() => {
    return [...notifications.value].sort((a, b) => {
      return new Date(b.created_at) - new Date(a.created_at)
    })
  })

  // Actions
  async function fetchNotifications(params = {}) {
    loading.value = true
    try {
      const data = await notificationsAPI.getNotifications(params)
      notifications.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch notifications',
      }
    } finally {
      loading.value = false
    }
  }

  async function fetchUnreadCount() {
    try {
      const response = await notificationsAPI.getUnreadCount()
      unreadCount.value = response.count
      return { success: true, count: response.count }
    } catch (error) {
      console.error('Failed to fetch unread count:', error)
      return { success: false }
    }
  }

  async function markAsRead(notificationIds) {
    try {
      await notificationsAPI.markAsRead(notificationIds)

      // Update local state
      notificationIds.forEach((id) => {
        const notification = notifications.value.find((n) => n.id === id)
        if (notification) {
          notification.read = true
          notification.read_at = new Date().toISOString()
        }
      })

      await fetchUnreadCount()
      return { success: true }
    } catch (error) {
      console.error('Failed to mark as read:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to mark as read',
      }
    }
  }

  async function markAllAsRead() {
    try {
      await notificationsAPI.markAllAsRead()

      // Update local state
      notifications.value.forEach((n) => {
        n.read = true
        n.read_at = new Date().toISOString()
      })

      unreadCount.value = 0
      return { success: true }
    } catch (error) {
      console.error('Failed to mark all as read:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to mark all as read',
      }
    }
  }

  async function deleteNotification(notificationId) {
    try {
      await notificationsAPI.deleteNotification(notificationId)

      // Remove from local state
      notifications.value = notifications.value.filter((n) => n.id !== notificationId)

      await fetchUnreadCount()
      return { success: true }
    } catch (error) {
      console.error('Failed to delete notification:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to delete notification',
      }
    }
  }

  async function fetchPreferences() {
    loading.value = true
    try {
      const data = await notificationsAPI.getPreferences()
      preferences.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch preferences:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch preferences',
      }
    } finally {
      loading.value = false
    }
  }

  async function updatePreferences(data) {
    loading.value = true
    try {
      const updated = await notificationsAPI.updatePreferences(data)
      preferences.value = updated
      return { success: true, data: updated }
    } catch (error) {
      console.error('Failed to update preferences:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to update preferences',
      }
    } finally {
      loading.value = false
    }
  }

  function addNotification(notification) {
    // Add to beginning of array
    notifications.value.unshift({
      ...notification,
      read: false,
      created_at: new Date().toISOString(),
    })

    unreadCount.value++
  }

  function getNotificationIcon(type) {
    const icons = {
      invitation: 'mail',
      mention: 'alternate_email',
      file_shared: 'cloud_upload',
      role_changed: 'badge',
      user_joined: 'person_add',
      system: 'info',
      security: 'security',
      success: 'check_circle',
      warning: 'warning',
      error: 'error',
    }
    return icons[type] || 'notifications'
  }

  function getNotificationColor(priority) {
    const colors = {
      low: 'grey',
      normal: 'primary',
      high: 'warning',
      urgent: 'negative',
    }
    return colors[priority] || 'primary'
  }

  return {
    notifications,
    unreadCount,
    preferences,
    loading,
    unreadNotifications,
    readNotifications,
    sortedNotifications,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    fetchPreferences,
    updatePreferences,
    addNotification,
    getNotificationIcon,
    getNotificationColor,
  }
})
