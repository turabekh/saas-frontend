<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h4">Notifications</div>
      <div class="row q-gutter-sm">
        <q-btn
          v-if="notificationStore.unreadCount > 0"
          flat
          label="Mark all read"
          icon="done_all"
          color="primary"
          @click="handleMarkAllRead"
        />
        <q-btn
          flat
          round
          dense
          icon="refresh"
          @click="handleRefresh"
          :loading="notificationStore.loading"
        >
          <q-tooltip>Refresh</q-tooltip>
        </q-btn>
      </div>
    </div>

    <!-- Tabs -->
    <q-card>
      <q-tabs
        v-model="tab"
        dense
        class="text-grey"
        active-color="primary"
        indicator-color="primary"
        align="left"
      >
        <q-tab
          name="all"
          label="All Notifications"
          :badge="notificationStore.notifications.length"
        />
        <q-tab name="unread" label="Unread" :badge="notificationStore.unreadCount" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <!-- All Notifications -->
        <q-tab-panel name="all" class="q-pa-none">
          <q-list v-if="notificationStore.sortedNotifications.length > 0" separator>
            <notification-item
              v-for="notification in notificationStore.sortedNotifications"
              :key="notification.id"
              :notification="notification"
              @click="handleNotificationClick(notification)"
              @delete="handleDeleteNotification(notification.id)"
            />
          </q-list>
          <div v-else class="text-center q-pa-xl">
            <q-icon name="notifications_none" size="80px" color="grey-5" class="q-mb-md" />
            <div class="text-h6 text-grey-7">No notifications yet</div>
            <div class="text-caption text-grey-6 q-mt-xs">
              You'll see notifications here when there's activity
            </div>
          </div>
        </q-tab-panel>

        <!-- Unread Notifications -->
        <q-tab-panel name="unread" class="q-pa-none">
          <q-list v-if="notificationStore.unreadNotifications.length > 0" separator>
            <notification-item
              v-for="notification in notificationStore.unreadNotifications"
              :key="notification.id"
              :notification="notification"
              @click="handleNotificationClick(notification)"
              @delete="handleDeleteNotification(notification.id)"
            />
          </q-list>
          <div v-else class="text-center q-pa-xl">
            <q-icon name="check_circle" size="80px" color="positive" class="q-mb-md" />
            <div class="text-h6 text-positive">All caught up!</div>
            <div class="text-caption text-grey-6 q-mt-xs">You have no unread notifications</div>
          </div>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useNotificationStore } from 'stores/notification'
import NotificationItem from 'components/common/NotificationItem.vue'

const $q = useQuasar()
const router = useRouter()
const notificationStore = useNotificationStore()

const tab = ref('all')

onMounted(async () => {
  await handleRefresh()
})

async function handleRefresh() {
  await notificationStore.fetchNotifications()
  await notificationStore.fetchUnreadCount()
}

async function handleNotificationClick(notification) {
  if (!notification.read) {
    await notificationStore.markAsRead([notification.id])
  }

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
    })
  }
}

async function handleDeleteNotification(notificationId) {
  $q.dialog({
    title: 'Delete Notification',
    message: 'Are you sure you want to delete this notification?',
    cancel: true,
    ok: {
      label: 'Delete',
      color: 'negative',
    },
  }).onOk(async () => {
    const result = await notificationStore.deleteNotification(notificationId)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: 'Notification deleted',
      })
    }
  })
}
</script>
