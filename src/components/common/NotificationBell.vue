<template>
  <q-btn flat round dense icon="notifications">
    <q-badge
      v-if="notificationStore.unreadCount > 0"
      color="negative"
      floating
      :label="notificationStore.unreadCount > 9 ? '9+' : notificationStore.unreadCount"
    />

    <q-menu max-width="420px" class="notification-menu" @before-show="onMenuOpen">
      <q-card class="notification-card">
        <!-- Header -->
        <q-card-section class="row items-center q-py-sm q-px-md bg-primary text-white">
          <div class="text-subtitle1 text-weight-medium">Notifications</div>
          <q-space />
          <q-btn
            v-if="notificationStore.unreadCount > 0"
            flat
            dense
            size="sm"
            label="Mark all read"
            color="white"
            @click="notificationStore.markAllAsRead()"
          />
        </q-card-section>

        <q-separator />

        <!-- Notifications List -->
        <q-scroll-area style="height: 400px" :thumb-style="thumbStyle">
          <q-list v-if="notificationStore.sortedNotifications.length > 0">
            <q-item
              v-for="notification in notificationStore.sortedNotifications"
              :key="notification.id"
              clickable
              @click="handleNotificationClick(notification)"
              :class="{ 'bg-blue-1': !notification.read }"
              class="notification-item"
            >
              <q-item-section avatar>
                <q-avatar
                  :color="notificationStore.getNotificationColor(notification.type)"
                  text-color="white"
                  :icon="notificationStore.getNotificationIcon(notification.type)"
                  size="40px"
                />
              </q-item-section>

              <q-item-section>
                <q-item-label class="text-weight-medium">
                  {{ notification.title || formatNotificationTitle(notification.type) }}
                </q-item-label>
                <q-item-label caption lines="2" class="q-mt-xs">
                  {{ notification.message }}
                </q-item-label>
                <q-item-label caption class="q-mt-xs text-grey-6">
                  <q-icon name="schedule" size="12px" />
                  {{ formatTime(notification.timestamp) }}
                </q-item-label>
              </q-item-section>

              <q-item-section side top>
                <div class="column items-end q-gutter-xs">
                  <q-icon v-if="!notification.read" name="circle" color="primary" size="8px" />
                  <q-btn
                    flat
                    round
                    dense
                    size="sm"
                    icon="close"
                    @click.stop="handleRemoveNotification(notification.id)"
                  >
                    <q-tooltip>Remove</q-tooltip>
                  </q-btn>
                </div>
              </q-item-section>
            </q-item>
          </q-list>

          <q-card-section v-else class="text-center q-pa-lg">
            <q-icon name="notifications_none" size="64px" color="grey-5" class="q-mb-md" />
            <div class="text-grey-7 text-subtitle1">No notifications</div>
            <div class="text-grey-6 text-caption q-mt-xs">You're all caught up!</div>
          </q-card-section>
        </q-scroll-area>

        <!-- Footer -->
        <q-separator />
        <q-card-actions
          v-if="notificationStore.notifications.length > 0"
          align="center"
          class="q-py-sm"
        >
          <q-btn
            flat
            dense
            size="sm"
            label="Clear all"
            color="negative"
            icon="delete_sweep"
            @click="handleClearAll"
          />
        </q-card-actions>
      </q-card>
    </q-menu>
  </q-btn>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { date, useQuasar } from 'quasar'
import { useNotificationStore } from 'stores/notification'

const $q = useQuasar()
const router = useRouter()
const notificationStore = useNotificationStore()

const thumbStyle = {
  right: '4px',
  borderRadius: '5px',
  backgroundColor: '#027be3',
  width: '5px',
  opacity: 0.75,
}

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

  return date.formatDate(timestamp, 'MMM DD, HH:mm')
}

function formatNotificationTitle(type) {
  const titles = {
    user_joined: 'New User',
    file_uploaded: 'File Uploaded',
    invitation_sent: 'Invitation Sent',
    invitation_accepted: 'Invitation Accepted',
    role_created: 'Role Created',
    role_updated: 'Role Updated',
    user_role_assigned: 'Role Assigned',
    user_role_removed: 'Role Removed',
    tenant_updated: 'Tenant Updated',
    tenant_created: 'Tenant Created',
    user_activated: 'User Activated',
    user_deactivated: 'User Deactivated',
  }
  return titles[type] || 'Notification'
}

function handleNotificationClick(notification) {
  notificationStore.markAsRead(notification.id)

  // Navigate based on notification type
  if (notification.route) {
    router.push(notification.route)
  } else {
    // Default navigation based on type
    switch (notification.type) {
      case 'file_uploaded':
        router.push('/files')
        break
      case 'invitation_sent':
      case 'invitation_accepted':
        router.push('/invitations')
        break
      case 'role_created':
      case 'role_updated':
      case 'user_role_assigned':
        router.push('/roles')
        break
      case 'user_joined':
      case 'user_activated':
      case 'user_deactivated':
        router.push('/users')
        break
      case 'tenant_updated':
      case 'tenant_created':
        router.push('/tenants')
        break
    }
  }
}

function handleRemoveNotification(notificationId) {
  notificationStore.removeNotification(notificationId)
}

function handleClearAll() {
  $q.dialog({
    title: 'Clear All Notifications',
    message: 'Are you sure you want to clear all notifications?',
    cancel: true,
    persistent: false,
  }).onOk(() => {
    notificationStore.clearAll()
    $q.notify({
      type: 'positive',
      message: 'All notifications cleared',
      position: 'top-right',
      timeout: 1000,
    })
  })
}

function onMenuOpen() {
  // Optional: Play notification sound or do something when menu opens
}

function handleWebSocketMessage(event) {
  console.log('WebSocket message received:', event.detail)
  const message = event.detail

  notificationStore.addNotification({
    type: message.type,
    title: formatNotificationTitle(message.type),
    message: getNotificationMessage(message),
    data: message.data,
  })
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
    case 'invitation_accepted':
      return `${data.email} accepted the invitation`
    case 'role_created':
      return `Role "${data.role_name}" was created`
    case 'role_updated':
      return `Role "${data.role_name}" was updated`
    case 'user_role_assigned':
      return `Role "${data.role_name}" assigned to ${data.username}`
    case 'user_role_removed':
      return `Role "${data.role_name}" removed from ${data.username}`
    case 'tenant_updated':
      return `Tenant "${data.tenant_name}" was updated`
    case 'tenant_created':
      return `Tenant "${data.tenant_name}" was created`
    case 'user_activated':
      return `${data.username} was activated`
    case 'user_deactivated':
      return `${data.username} was deactivated`
    default:
      return data.message || 'New notification'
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
  min-width: 380px;
}

.notification-card {
  border-radius: 8px;
  overflow: hidden;
}

.notification-item {
  transition: background-color 0.2s;
}

.notification-item:hover {
  background-color: rgba(0, 0, 0, 0.02);
}
</style>
