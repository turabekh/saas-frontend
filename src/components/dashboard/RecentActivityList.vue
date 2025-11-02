<template>
  <div>
    <q-list v-if="auditLogStore.logs.length > 0" separator>
      <q-item v-for="log in auditLogStore.logs" :key="log.id">
        <q-item-section avatar>
          <q-avatar
            :color="auditLogStore.getActionColor(log.action)"
            text-color="white"
            :icon="auditLogStore.getActionIcon(log.action)"
          />
        </q-item-section>

        <q-item-section>
          <q-item-label>
            <span class="text-weight-medium">{{ log.action }}</span>
            on
            <span class="text-primary">{{ log.resource_type }}</span>
          </q-item-label>
          <q-item-label caption>
            <q-icon name="person" size="14px" />
            {{ getUserName(log.user_id) }}
            •
            <q-icon name="schedule" size="14px" />
            {{ formatTime(log.created_at) }}
          </q-item-label>
          <q-item-label caption v-if="log.details" class="q-mt-xs">
            {{ log.details }}
          </q-item-label>
        </q-item-section>

        <q-item-section side>
          <q-badge :color="auditLogStore.getStatusColor(log.status)" :label="log.status" />
        </q-item-section>
      </q-item>
    </q-list>

    <div v-else-if="auditLogStore.loading" class="text-center q-pa-lg">
      <q-spinner color="primary" size="50px" />
    </div>

    <div v-else class="text-center q-pa-lg">
      <q-icon name="history" size="64px" color="grey-5" class="q-mb-md" />
      <div class="text-grey-7">No recent activity</div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { date } from 'quasar'
import { useAuditLogStore } from 'stores/auditLog'
import { useUserStore } from 'stores/user'

const props = defineProps({
  limit: {
    type: Number,
    default: 10,
  },
})

const auditLogStore = useAuditLogStore()
const userStore = useUserStore()

onMounted(async () => {
  await userStore.fetchUsers()
  await auditLogStore.fetchLogs({ limit: props.limit })
})

function getUserName(userId) {
  if (!userId) return 'System'
  const user = userStore.users.find((u) => u.id === userId)
  return user ? user.username : 'Unknown User'
}

function formatTime(timestamp) {
  const now = Date.now()
  const logTime = new Date(timestamp).getTime()
  const diff = now - logTime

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
