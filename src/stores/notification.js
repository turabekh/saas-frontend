import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useNotificationStore = defineStore('notification', () => {
  // State
  const notifications = ref([])

  // Getters
  const unreadCount = computed(() => {
    return notifications.value.filter((n) => !n.read).length
  })

  const sortedNotifications = computed(() => {
    return [...notifications.value].sort((a, b) => {
      return new Date(b.timestamp) - new Date(a.timestamp)
    })
  })

  // Actions
  function addNotification(notification) {
    const newNotification = {
      id: Date.now() + Math.random(), // Ensure unique ID
      timestamp: new Date().toISOString(),
      read: false,
      ...notification,
    }

    notifications.value.unshift(newNotification)

    // Keep only last 100 notifications
    if (notifications.value.length > 100) {
      notifications.value = notifications.value.slice(0, 100)
    }

    // Save to localStorage
    saveToLocalStorage()
  }

  function markAsRead(notificationId) {
    const notification = notifications.value.find((n) => n.id === notificationId)
    if (notification && !notification.read) {
      notification.read = true
      saveToLocalStorage()
    }
  }

  function markAllAsRead() {
    notifications.value.forEach((n) => {
      n.read = true
    })
    saveToLocalStorage()
  }

  function clearAll() {
    notifications.value = []
    saveToLocalStorage()
  }

  function removeNotification(notificationId) {
    notifications.value = notifications.value.filter((n) => n.id !== notificationId)
    saveToLocalStorage()
  }

  function saveToLocalStorage() {
    try {
      localStorage.setItem('notifications', JSON.stringify(notifications.value))
    } catch (error) {
      console.error('Failed to save notifications:', error)
    }
  }

  function loadFromLocalStorage() {
    try {
      const stored = localStorage.getItem('notifications')
      if (stored) {
        notifications.value = JSON.parse(stored)
      }
    } catch (error) {
      console.error('Failed to load notifications:', error)
    }
  }

  function getNotificationIcon(type) {
    const icons = {
      user_joined: 'person_add',
      file_uploaded: 'cloud_upload',
      invitation_sent: 'mail',
      invitation_accepted: 'check_circle',
      role_created: 'badge',
      role_updated: 'edit',
      user_role_assigned: 'badge',
      user_role_removed: 'remove_circle',
      tenant_updated: 'business',
      tenant_created: 'add_business',
      user_activated: 'check_circle',
      user_deactivated: 'block',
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
      invitation_accepted: 'positive',
      role_created: 'purple',
      role_updated: 'orange',
      user_role_assigned: 'primary',
      user_role_removed: 'negative',
      tenant_updated: 'blue',
      tenant_created: 'positive',
      user_activated: 'positive',
      user_deactivated: 'negative',
      info: 'info',
      success: 'positive',
      warning: 'warning',
      error: 'negative',
    }
    return colors[type] || 'grey'
  }

  // Load notifications on store creation
  loadFromLocalStorage()

  return {
    notifications,
    unreadCount,
    sortedNotifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    removeNotification,
    getNotificationIcon,
    getNotificationColor,
  }
})
