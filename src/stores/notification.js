import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useNotificationStore = defineStore('notification', () => {
  // State
  const notifications = ref([])
  const unreadCount = ref(0)

  // Actions
  function addNotification(notification) {
    const newNotification = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      read: false,
      ...notification,
    }

    notifications.value.unshift(newNotification)
    unreadCount.value++

    // Keep only last 50 notifications
    if (notifications.value.length > 50) {
      notifications.value = notifications.value.slice(0, 50)
    }
  }

  function markAsRead(notificationId) {
    const notification = notifications.value.find((n) => n.id === notificationId)
    if (notification && !notification.read) {
      notification.read = true
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    }
  }

  function markAllAsRead() {
    notifications.value.forEach((n) => {
      n.read = true
    })
    unreadCount.value = 0
  }

  function clearAll() {
    notifications.value = []
    unreadCount.value = 0
  }

  function getNotificationIcon(type) {
    const icons = {
      user_joined: 'person_add',
      file_uploaded: 'cloud_upload',
      invitation_sent: 'mail',
      role_created: 'badge',
      user_role_assigned: 'badge',
      tenant_updated: 'business',
      info: 'info',
      success: 'check_circle',
      warning: 'warning',
      error: 'error',
    }
    return icons[type] || 'notifications'
  }

  function getNotificationColor(type) {
    const colors = {
      user_joined: 'primary',
      file_uploaded: 'positive',
      invitation_sent: 'info',
      role_created: 'purple',
      user_role_assigned: 'orange',
      tenant_updated: 'blue',
      info: 'info',
      success: 'positive',
      warning: 'warning',
      error: 'negative',
    }
    return colors[type] || 'grey'
  }

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    getNotificationIcon,
    getNotificationColor,
  }
})
