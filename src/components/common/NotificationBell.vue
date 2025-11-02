<template>
  <q-btn flat round dense icon="notifications">
    <q-badge
      v-if="notificationStore.unreadCount > 0"
      color="negative"
      floating
      :label="notificationStore.unreadCount > 9 ? '9+' : notificationStore.unreadCount"
    />

    <q-menu max-width="420px" class="notification-menu">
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
            @click="handleMarkAllRead"
          />
        </q-card-section>

        <q-separator />

        <!-- Tabs -->
        <q-tabs v-model="tab" dense align="justify" class="text-grey">
          <q-tab name="all" label="All" />
          <q-tab name="unread" :label="`Unread (${notificationStore.unreadCount})`" />
        </q-tabs>

        <q-separator />

        <!-- Notifications List -->
        <q-scroll-area style="height: 400px" :thumb-style="thumbStyle">
          <q-tab-panels v-model="tab" animated>
            <!-- All Notifications -->
            <q-tab-panel name="all" class="q-pa-none">
              <q-list v-if="notificationStore.sortedNotifications.length > 0">
                <notification-item
                  v-for="notification in notificationStore.sortedNotifications"
                  :key="notification.id"
                  :notification="notification"
                  @click="handleNotificationClick(notification)"
                  @delete="handleDeleteNotification(notification.id)"
                />
              </q-list>
              <div v-else class="text-center q-pa-lg">
                <q-icon name="notifications_none" size="64px" color="grey-5" class="q-mb-md" />
                <div class="text-grey-7">No notifications</div>
              </div>
            </q-tab-panel>

            <!-- Unread Notifications -->
            <q-tab-panel name="unread" class="q-pa-none">
              <q-list v-if="notificationStore.unreadNotifications.length > 0">
                <notification-item
                  v-for="notification in notificationStore.unreadNotifications"
                  :key="notification.id"
                  :notification="notification"
                  @click="handleNotificationClick(notification)"
                  @delete="handleDeleteNotification(notification.id)"
                />
              </q-list>
              <div v-else class="text-center q-pa-lg">
                <q-icon name="check_circle" size="64px" color="positive" class="q-mb-md" />
                <div class="text-grey-7">All caught up!</div>
              </div>
            </q-tab-panel>
          </q-tab-panels>
        </q-scroll-area>

        <!-- Footer -->
        <q-separator />
        <q-card-actions align="center" class="q-py-sm">
          <q-btn
            flat
            dense
            size="sm"
            label="View All"
            color="primary"
            icon="visibility"
            @click="handleViewAll"
          />
          <q-btn
            flat
            dense
            size="sm"
            label="Settings"
            color="primary"
            icon="settings"
            @click="handleSettings"
          />
        </q-card-actions>
      </q-card>
    </q-menu>
  </q-btn>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useNotificationStore } from 'stores/notification'
import NotificationItem from './NotificationItem.vue'

const $q = useQuasar()
const router = useRouter()
const notificationStore = useNotificationStore()

const tab = ref('all')

const thumbStyle = {
  right: '4px',
  borderRadius: '5px',
  backgroundColor: '#027be3',
  width: '5px',
  opacity: 0.75,
}

onMounted(async () => {
  await notificationStore.fetchNotifications()
  await notificationStore.fetchUnreadCount()

  // Listen for real-time notifications
  window.addEventListener('ws-message', handleWebSocketMessage)
})

onUnmounted(() => {
  window.removeEventListener('ws-message', handleWebSocketMessage)
})

function handleWebSocketMessage(event) {
  const message = event.detail

  if (message.type === 'notification') {
    // Add notification to store
    notificationStore.addNotification(message.data)

    // Show toast notification
    $q.notify({
      type: 'info',
      message: message.data.title,
      caption: message.data.message,
      position: 'top-right',
      icon: notificationStore.getNotificationIcon(message.data.type),
      timeout: 5000,
      actions: [
        {
          label: 'View',
          color: 'white',
          handler: () => {
            if (message.data.action_url) {
              router.push(message.data.action_url)
            }
          },
        },
      ],
    })
  }
}

async function handleNotificationClick(notification) {
  // Mark as read
  if (!notification.read) {
    await notificationStore.markAsRead([notification.id])
  }

  // Navigate if has action URL
  if (notification.action_url) {
    router.push(notification.action_url)
  }
}

async function handleMarkAllRead() {
  const result = await notificationStore.markAllAsRead()

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'All notifications marked as read',
      position: 'top-right',
      timeout: 1000,
    })
  }
}

async function handleDeleteNotification(notificationId) {
  const result = await notificationStore.deleteNotification(notificationId)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Notification deleted',
      position: 'top-right',
      timeout: 1000,
    })
  }
}

function handleViewAll() {
  router.push('/notifications')
}

function handleSettings() {
  router.push('/notification-settings')
}
</script>

<style scoped>
.notification-menu {
  min-width: 380px;
}

.notification-card {
  border-radius: 8px;
  overflow: hidden;
}
</style>
