<template>
  <q-item
    clickable
    @click="$emit('click')"
    :class="{ 'bg-blue-1': !notification.read }"
    class="notification-item"
  >
    <q-item-section avatar>
      <q-avatar
        :color="notificationStore.getNotificationColor(notification.priority)"
        text-color="white"
        :icon="notificationStore.getNotificationIcon(notification.type)"
        size="40px"
      />
    </q-item-section>

    <q-item-section>
      <q-item-label class="text-weight-medium">
        {{ notification.title }}
      </q-item-label>
      <q-item-label caption lines="2" class="q-mt-xs">
        {{ notification.message }}
      </q-item-label>
      <q-item-label caption class="q-mt-xs text-grey-6">
        <q-icon name="schedule" size="12px" />
        {{ formatTime(notification.created_at) }}
      </q-item-label>
    </q-item-section>

    <q-item-section side top>
      <div class="column items-end q-gutter-xs">
        <q-icon v-if="!notification.read" name="circle" color="primary" size="8px" />
        <q-btn flat round dense size="sm" icon="close" @click.stop="$emit('delete')">
          <q-tooltip>Delete</q-tooltip>
        </q-btn>
      </div>
    </q-item-section>
  </q-item>
</template>

<script setup>
import { date } from 'quasar'
import { useNotificationStore } from 'stores/notification'

defineProps({
  notification: {
    type: Object,
    required: true,
  },
})

defineEmits(['click', 'delete'])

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

  return date.formatDate(timestamp, 'MMM DD, HH:mm')
}
</script>

<style scoped>
.notification-item {
  transition: background-color 0.2s;
}

.notification-item:hover {
  background-color: rgba(0, 0, 0, 0.02);
}
</style>
