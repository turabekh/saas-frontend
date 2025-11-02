<template>
  <q-btn flat round dense icon="notifications">
    <q-badge v-if="notificationStore.unreadCount > 0" color="negative" floating>
      {{ notificationStore.unreadCount }}
    </q-badge>

    <q-menu max-width="400px" max-height="500px" class="notification-menu">
      <q-card>
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">Notifications</div>
          <q-space />
          <q-btn
            v-if="notificationStore.notifications.length > 0"
            flat
            dense
            size="sm"
            label="Mark all read"
            @click="notificationStore.markAllAsRead()"
          />
        </q-card-section>

        <q-separator />

        <q-scroll-area style="height: 400px">
          <q-list v-if="notificationStore.notifications.length > 0">
            <q-item
              v-for="notification in notificationStore.notifications"
              :key="notification.id"
              clickable
              @click="handleNotificationClick(notification)"
              :class="{ 'bg-blue-1': !notification.read }"
            >
              <q-item-section avatar>
                <q-avatar
                  :color="notificationStore.getNotificationColor(notification.type)"
                  text-color="white"
                  :icon="notificationStore.getNotificationIcon(notification.type)"
                />
              </q-item-section>

              <q-item-section>
                <q-item-label>{{ notification.title || notification.type }}</q-item-label>
                <q-item-label caption>
                  {{ notification.message }}
                </q-item-label>
                <q-item-label caption class="q-mt-xs">
                  {{ formatTime(notification.timestamp) }}
                </q-item-label>
              </q-item-section>

              <q-item-section side top>
                <q-icon v-if="!notification.read" name="circle" color="primary" size="xs" />
              </q-item-section>
            </q-item>
          </q-list>

          <q-card-section v-else class="text-center text-grey-7">
            <q-icon name="notifications_none" size="48px" class="q-mb-sm" />
            <div>No notifications</div>
          </q-card-section>
        </q-scroll-area>

        <q-separator />

        <q-card-actions v-if="notificationStore.notifications.length > 0" align="center">
          <q-btn
            flat
            dense
            size="sm"
            label="Clear all"
            color="negative"
            @click="notificationStore.clearAll()"
          />
        </q-card-actions>
      </q-card>
    </q-menu>
  </q-btn>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { date } from 'quasar'
import { useNotificationStore } from 'stores/notification'

const notificationStore = useNotificationStore()

function formatTime(timestamp) {
  const now = Date.now()
  const notifTime = new Date(timestamp).getTime()
  const diff = now - notifTime

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`

  return date.formatDate(timestamp, 'MMM DD')
}

function handleNotificationClick(notification) {
  notificationStore.markAsRead(notification.id)

  // You can add navigation logic here based on notification type
  // For example:
  // if (notification.type === 'file_uploaded') {
  //   router.push('/files')
  // }
}

function handleWebSocketMessage(event) {
  const message = event.detail

  notificationStore.addNotification({
    type: message.type,
    title: getNotificationTitle(message.type),
    message: getNotificationMessage(message),
    data: message.data,
  })
}

function getNotificationTitle(type) {
  const titles = {
    user_joined: 'New User',
    file_uploaded: 'File Uploaded',
    invitation_sent: 'Invitation Sent',
    role_created: 'Role Created',
    user_role_assigned: 'Role Assigned',
    tenant_updated: 'Tenant Updated',
  }
  return titles[type] || 'Notification'
}

function getNotificationMessage(message) {
  const { type, data } = message

  switch (type) {
    case 'user_joined':
      return `${data.username} joined the tenant`
    case 'file_uploaded':
      return `${data.filename} was uploaded`
    case 'invitation_sent':
      return `Invitation sent to ${data.email}`
    case 'role_created':
      return `Role "${data.role_name}" was created`
    case 'user_role_assigned':
      return `Role "${data.role_name}" assigned to ${data.username}`
    case 'tenant_updated':
      return 'Tenant settings were updated'
    default:
      return 'New notification'
  }
}

onMounted(() => {
  window.addEventListener('ws-message', handleWebSocketMessage)
})

onUnmounted(() => {
  window.removeEventListener('ws-message', handleWebSocketMessage)
})
</script>

<style scoped>
.notification-menu {
  min-width: 350px;
}
</style>
