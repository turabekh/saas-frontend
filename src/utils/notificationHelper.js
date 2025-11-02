import { useNotificationStore } from 'stores/notification'
import { useTenantStore } from 'stores/tenant'
import { useAuthStore } from 'stores/auth'
import websocketManager from 'src/utils/websocketManager'

export async function sendNotification({
  userId,
  type,
  title,
  message,
  actionUrl = null,
  actionLabel = null,
  priority = 'normal',
  data = null,
}) {
  const notificationStore = useNotificationStore()
  const tenantStore = useTenantStore()
  const authStore = useAuthStore()

  // Add notification locally if it's for the current user
  if (userId === authStore.user?.id) {
    notificationStore.addNotification({
      id: Date.now(),
      type,
      title,
      message,
      action_url: actionUrl,
      action_label: actionLabel,
      priority,
      data,
    })
  }

  // Send via WebSocket
  if (websocketManager.isConnected.value && tenantStore.currentTenant) {
    websocketManager.send(
      'notification',
      {
        user_id: userId,
        type,
        title,
        message,
        action_url: actionUrl,
        action_label: actionLabel,
        priority,
        data,
      },
      `tenant:${tenantStore.currentTenant.id}:user:${userId}`,
    )
  }
}

export function notifySuccess(title, message, actionUrl = null) {
  sendNotification({
    userId: useAuthStore().user?.id,
    type: 'success',
    title,
    message,
    actionUrl,
    priority: 'normal',
  })
}

export function notifyError(title, message, actionUrl = null) {
  sendNotification({
    userId: useAuthStore().user?.id,
    type: 'error',
    title,
    message,
    actionUrl,
    priority: 'high',
  })
}

export function notifyWarning(title, message, actionUrl = null) {
  sendNotification({
    userId: useAuthStore().user?.id,
    type: 'warning',
    title,
    message,
    actionUrl,
    priority: 'high',
  })
}

export function notifyInfo(title, message, actionUrl = null) {
  sendNotification({
    userId: useAuthStore().user?.id,
    type: 'info',
    title,
    message,
    actionUrl,
    priority: 'normal',
  })
}
