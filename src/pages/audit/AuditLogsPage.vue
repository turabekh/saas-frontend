<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h4">Audit Logs</div>
      <div class="row q-gutter-sm">
        <q-btn flat round dense icon="filter_list" @click="showFilters = !showFilters">
          <q-badge v-if="hasActiveFilters" color="red" floating>!</q-badge>
          <q-tooltip>{{ showFilters ? 'Hide' : 'Show' }} Filters</q-tooltip>
        </q-btn>
        <q-btn
          flat
          round
          dense
          icon="refresh"
          @click="handleRefresh"
          :loading="auditLogStore.loading"
        >
          <q-tooltip>Refresh</q-tooltip>
        </q-btn>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-caption text-grey-7">Total Logs</div>
            <div class="text-h5 text-weight-bold text-primary">
              {{ auditLogStore.stats.total_logs || 0 }}
            </div>
            <div class="text-caption">Last {{ statsDays }} days</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-caption text-grey-7">Success Rate</div>
            <div class="text-h5 text-weight-bold text-positive">{{ successRate }}%</div>
            <div class="text-caption">{{ successCount }} successful</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-caption text-grey-7">Failed Actions</div>
            <div class="text-h5 text-weight-bold text-negative">
              {{ failedCount }}
            </div>
            <div class="text-caption">Requires attention</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-caption text-grey-7">Most Active</div>
            <div class="text-h6 text-weight-bold text-info">
              {{ mostActiveAction }}
            </div>
            <div class="text-caption">{{ mostActiveCount }} times</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Filters -->
    <q-slide-transition>
      <q-card v-show="showFilters" class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 q-mb-md">Filters</div>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-3">
              <q-select
                v-model="filters.user_id"
                :options="userOptions"
                label="User"
                outlined
                dense
                clearable
                emit-value
                map-options
              >
                <template v-slot:prepend>
                  <q-icon name="person" />
                </template>
              </q-select>
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <q-select
                v-model="filters.action"
                :options="actionOptions"
                label="Action"
                outlined
                dense
                clearable
              >
                <template v-slot:prepend>
                  <q-icon name="play_arrow" />
                </template>
              </q-select>
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <q-select
                v-model="filters.resource_type"
                :options="resourceOptions"
                label="Resource Type"
                outlined
                dense
                clearable
              >
                <template v-slot:prepend>
                  <q-icon name="category" />
                </template>
              </q-select>
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <q-select
                v-model="filters.status"
                :options="statusOptions"
                label="Status"
                outlined
                dense
                clearable
              >
                <template v-slot:prepend>
                  <q-icon name="info" />
                </template>
              </q-select>
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filters.start_date"
                label="Start Date"
                type="datetime-local"
                outlined
                dense
                clearable
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filters.end_date"
                label="End Date"
                type="datetime-local"
                outlined
                dense
                clearable
              >
                <template v-slot:prepend>
                  <q-icon name="event" />
                </template>
              </q-input>
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <q-btn
                color="primary"
                label="Apply Filters"
                icon="filter_alt"
                @click="handleApplyFilters"
                :loading="auditLogStore.loading"
                class="full-width"
              />
            </div>

            <div class="col-12 col-sm-6 col-md-3">
              <q-btn
                flat
                color="negative"
                label="Clear Filters"
                icon="clear"
                @click="handleClearFilters"
                class="full-width"
              />
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-slide-transition>

    <!-- Logs Table -->
    <q-card>
      <q-table
        :rows="auditLogStore.logs"
        :columns="columns"
        row-key="id"
        flat
        :loading="auditLogStore.loading"
        :pagination="pagination"
        @request="onRequest"
      >
        <template v-slot:body-cell-action="props">
          <q-td :props="props">
            <q-chip
              :color="auditLogStore.getActionColor(props.row.action)"
              text-color="white"
              dense
              :icon="auditLogStore.getActionIcon(props.row.action)"
            >
              {{ props.row.action }}
            </q-chip>
          </q-td>
        </template>

        <template v-slot:body-cell-user="props">
          <q-td :props="props">
            <div v-if="props.row.user_id" class="row items-center">
              <q-avatar color="primary" text-color="white" size="32px" class="q-mr-sm">
                {{ getUserInitials(props.row.user_id) }}
              </q-avatar>
              <div>{{ getUserName(props.row.user_id) }}</div>
            </div>
            <div v-else class="text-grey-7">System</div>
          </q-td>
        </template>

        <template v-slot:body-cell-resource="props">
          <q-td :props="props">
            <div>
              <q-badge color="info" :label="props.row.resource_type" />
            </div>
            <div v-if="props.row.resource_id" class="text-caption text-grey-7 q-mt-xs">
              ID: {{ props.row.resource_id.substring(0, 8) }}...
            </div>
          </q-td>
        </template>

        <template v-slot:body-cell-status="props">
          <q-td :props="props">
            <q-badge
              :color="auditLogStore.getStatusColor(props.row.status)"
              :label="props.row.status"
            />
          </q-td>
        </template>

        <template v-slot:body-cell-created_at="props">
          <q-td :props="props">
            <div>{{ formatDate(props.row.created_at) }}</div>
            <div class="text-caption text-grey-7">
              {{ formatTime(props.row.created_at) }}
            </div>
          </q-td>
        </template>

        <template v-slot:body-cell-actions="props">
          <q-td :props="props">
            <q-btn flat round dense icon="visibility" @click="handleViewDetails(props.row)">
              <q-tooltip>View Details</q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Details Dialog -->
    <q-dialog v-model="showDetailsDialog">
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">Log Details</div>
        </q-card-section>

        <q-separator />

        <q-card-section v-if="selectedLog">
          <q-list>
            <q-item>
              <q-item-section>
                <q-item-label overline>Action</q-item-label>
                <q-item-label>
                  <q-chip
                    :color="auditLogStore.getActionColor(selectedLog.action)"
                    text-color="white"
                    :icon="auditLogStore.getActionIcon(selectedLog.action)"
                  >
                    {{ selectedLog.action }}
                  </q-chip>
                </q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label overline>Resource</q-item-label>
                <q-item-label>{{ selectedLog.resource_type }}</q-item-label>
                <q-item-label caption v-if="selectedLog.resource_id">
                  ID: {{ selectedLog.resource_id }}
                </q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label overline>User</q-item-label>
                <q-item-label>{{ getUserName(selectedLog.user_id) }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label overline>Status</q-item-label>
                <q-item-label>
                  <q-badge
                    :color="auditLogStore.getStatusColor(selectedLog.status)"
                    :label="selectedLog.status"
                  />
                </q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label overline>Timestamp</q-item-label>
                <q-item-label>{{ formatDate(selectedLog.created_at) }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="selectedLog.ip_address">
              <q-item-section>
                <q-item-label overline>IP Address</q-item-label>
                <q-item-label>{{ selectedLog.ip_address }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="selectedLog.user_agent">
              <q-item-section>
                <q-item-label overline>User Agent</q-item-label>
                <q-item-label caption class="text-wrap">
                  {{ selectedLog.user_agent }}
                </q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="selectedLog.details">
              <q-item-section>
                <q-item-label overline>Details</q-item-label>
                <q-item-label caption class="text-wrap">
                  {{ selectedLog.details }}
                </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Close" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { date } from 'quasar'
import { useAuditLogStore } from 'stores/auditLog'
import { useUserStore } from 'stores/user'

const auditLogStore = useAuditLogStore()
const userStore = useUserStore()

const showFilters = ref(false)
const showDetailsDialog = ref(false)
const selectedLog = ref(null)
const statsDays = ref(7)

const filters = reactive({
  user_id: null,
  action: null,
  resource_type: null,
  status: null,
  start_date: null,
  end_date: null,
})

const pagination = ref({
  page: 1,
  rowsPerPage: 50,
  rowsNumber: 0,
})

const columns = [
  {
    name: 'action',
    label: 'Action',
    align: 'left',
    field: 'action',
    sortable: true,
  },
  {
    name: 'resource',
    label: 'Resource',
    align: 'left',
    field: 'resource_type',
    sortable: true,
  },
  {
    name: 'user',
    label: 'User',
    align: 'left',
    field: 'user_id',
  },
  {
    name: 'status',
    label: 'Status',
    align: 'center',
    field: 'status',
    sortable: true,
  },
  {
    name: 'created_at',
    label: 'Timestamp',
    align: 'left',
    field: 'created_at',
    sortable: true,
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center',
  },
]

const actionOptions = [
  'login',
  'logout',
  'create',
  'read',
  'update',
  'delete',
  'upload',
  'download',
  'invite',
  'accept',
  'reject',
]

const resourceOptions = ['user', 'role', 'file', 'tenant', 'invitation', 'permission']

const statusOptions = ['success', 'failed', 'error', 'pending']

const userOptions = computed(() => {
  return userStore.users.map((user) => ({
    label: user.username,
    value: user.id,
  }))
})

const hasActiveFilters = computed(() => {
  return Object.values(filters).some((v) => v !== null && v !== '')
})

const successRate = computed(() => {
  const stats = auditLogStore.stats.statuses || {}
  const success = stats.success || 0
  const total = auditLogStore.stats.total_logs || 0
  return total > 0 ? Math.round((success / total) * 100) : 0
})

const successCount = computed(() => {
  const stats = auditLogStore.stats.statuses || {}
  return stats.success || 0
})

const failedCount = computed(() => {
  const stats = auditLogStore.stats.statuses || {}
  return (stats.failed || 0) + (stats.error || 0)
})

const mostActiveAction = computed(() => {
  const actions = auditLogStore.stats.actions || {}
  const entries = Object.entries(actions)
  if (entries.length === 0) return 'N/A'
  const sorted = entries.sort((a, b) => b[1] - a[1])
  return sorted[0][0]
})

const mostActiveCount = computed(() => {
  const actions = auditLogStore.stats.actions || {}
  const entries = Object.entries(actions)
  if (entries.length === 0) return 0
  const sorted = entries.sort((a, b) => b[1] - a[1])
  return sorted[0][1]
})

onMounted(async () => {
  await userStore.fetchUsers()
  await auditLogStore.fetchStats(statsDays.value)
  await loadLogs()
})

async function loadLogs() {
  const params = {
    skip: (pagination.value.page - 1) * pagination.value.rowsPerPage,
    limit: pagination.value.rowsPerPage,
  }

  // Add filters
  if (filters.user_id) params.user_id = filters.user_id
  if (filters.action) params.action = filters.action
  if (filters.resource_type) params.resource_type = filters.resource_type
  if (filters.status) params.status = filters.status
  if (filters.start_date) params.start_date = new Date(filters.start_date).toISOString()
  if (filters.end_date) params.end_date = new Date(filters.end_date).toISOString()

  await auditLogStore.fetchLogs(params)
  await auditLogStore.fetchCount(params)
  pagination.value.rowsNumber = auditLogStore.totalCount
}

async function onRequest(props) {
  pagination.value = props.pagination
  await loadLogs()
}

async function handleRefresh() {
  await auditLogStore.fetchStats(statsDays.value)
  await loadLogs()
}

async function handleApplyFilters() {
  pagination.value.page = 1
  await loadLogs()
}

function handleClearFilters() {
  Object.keys(filters).forEach((key) => {
    filters[key] = null
  })
  handleApplyFilters()
}

function handleViewDetails(log) {
  selectedLog.value = log
  showDetailsDialog.value = true
}

function getUserName(userId) {
  if (!userId) return 'System'
  const user = userStore.users.find((u) => u.id === userId)
  return user ? user.username : 'Unknown User'
}

function getUserInitials(userId) {
  const name = getUserName(userId)
  return name.substring(0, 2).toUpperCase()
}

function formatDate(timestamp) {
  return date.formatDate(timestamp, 'YYYY-MM-DD HH:mm:ss')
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

  return date.formatDate(timestamp, 'MMM DD')
}
</script>
