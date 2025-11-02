<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h4">Dashboard</div>
        <div class="text-caption text-grey-7">Welcome back, {{ authStore.user?.username }}!</div>
      </div>
      <q-btn flat round dense icon="refresh" @click="refreshData" :loading="dashboardStore.loading">
        <q-tooltip>Refresh</q-tooltip>
      </q-btn>
    </div>

    <!-- Stats Cards -->
    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-sm-6 col-md-4 col-lg-2">
        <q-card>
          <q-card-section>
            <div class="row items-center">
              <q-avatar color="primary" text-color="white" icon="people" size="48px" />
              <div class="q-ml-md">
                <div class="text-caption text-grey-7">Total Users</div>
                <div class="text-h5 text-weight-bold">
                  {{ dashboardStore.stats.total_users }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-4 col-lg-2">
        <q-card>
          <q-card-section>
            <div class="row items-center">
              <q-avatar color="positive" text-color="white" icon="cloud" size="48px" />
              <div class="q-ml-md">
                <div class="text-caption text-grey-7">Total Files</div>
                <div class="text-h5 text-weight-bold">
                  {{ dashboardStore.stats.total_files }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-4 col-lg-2">
        <q-card>
          <q-card-section>
            <div class="row items-center">
              <q-avatar color="purple" text-color="white" icon="storage" size="48px" />
              <div class="q-ml-md">
                <div class="text-caption text-grey-7">Storage Used</div>
                <div class="text-h5 text-weight-bold">
                  {{ dashboardStore.formatBytes(dashboardStore.stats.total_storage) }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-4 col-lg-2">
        <q-card>
          <q-card-section>
            <div class="row items-center">
              <q-avatar color="warning" text-color="white" icon="mail" size="48px" />
              <div class="q-ml-md">
                <div class="text-caption text-grey-7">Pending Invites</div>
                <div class="text-h5 text-weight-bold">
                  {{ dashboardStore.stats.pending_invitations }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-4 col-lg-2">
        <q-card>
          <q-card-section>
            <div class="row items-center">
              <q-avatar color="info" text-color="white" icon="trending_up" size="48px" />
              <div class="q-ml-md">
                <div class="text-caption text-grey-7">Activity (7d)</div>
                <div class="text-h5 text-weight-bold">
                  {{ dashboardStore.stats.recent_activity }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-4 col-lg-2">
        <q-card>
          <q-card-section>
            <div class="row items-center">
              <q-avatar color="positive" text-color="white" icon="person_add" size="48px" />
              <div class="q-ml-md">
                <div class="text-caption text-grey-7">New Users</div>
                <div class="text-h5 text-weight-bold">
                  {{ dashboardStore.stats.new_users_this_month }}
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <div class="row q-col-gutter-md">
      <!-- Activity Chart -->
      <div class="col-12 col-md-8">
        <q-card>
          <q-card-section>
            <div class="row items-center justify-between">
              <div class="text-h6">Activity Overview</div>
              <q-select
                v-model="chartDays"
                :options="[7, 14, 30]"
                dense
                outlined
                style="width: 100px"
                @update:model-value="handleChartDaysChange"
              />
            </div>
          </q-card-section>
          <q-separator />
          <q-card-section>
            <apex-chart
              v-if="chartOptions"
              type="area"
              height="300"
              :options="chartOptions"
              :series="chartSeries"
            />
            <div v-else class="text-center q-pa-lg">
              <q-spinner color="primary" size="50px" />
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Quick Actions -->
      <div class="col-12 col-md-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">Quick Actions</div>
          </q-card-section>
          <q-separator />
          <q-list>
            <q-item clickable @click="$router.push('/users')">
              <q-item-section avatar>
                <q-avatar color="primary" text-color="white" icon="person_add" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Add User</q-item-label>
                <q-item-label caption>Invite new team member</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" />
              </q-item-section>
            </q-item>

            <q-item clickable @click="$router.push('/files')">
              <q-item-section avatar>
                <q-avatar color="positive" text-color="white" icon="cloud_upload" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Upload File</q-item-label>
                <q-item-label caption>Add files to storage</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" />
              </q-item-section>
            </q-item>

            <q-item clickable @click="$router.push('/invitations')">
              <q-item-section avatar>
                <q-avatar color="warning" text-color="white" icon="mail" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Send Invitation</q-item-label>
                <q-item-label caption>Invite via email</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" />
              </q-item-section>
            </q-item>

            <q-item clickable @click="$router.push('/roles')">
              <q-item-section avatar>
                <q-avatar color="purple" text-color="white" icon="badge" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Manage Roles</q-item-label>
                <q-item-label caption>Configure permissions</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" />
              </q-item-section>
            </q-item>

            <q-item clickable @click="$router.push('/audit-logs')">
              <q-item-section avatar>
                <q-avatar color="info" text-color="white" icon="history" />
              </q-item-section>
              <q-item-section>
                <q-item-label>View Audit Logs</q-item-label>
                <q-item-label caption>See activity history</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="chevron_right" />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="q-mt-md">
      <q-card>
        <q-card-section>
          <div class="row items-center justify-between">
            <div class="text-h6">Recent Activity</div>
            <q-btn
              flat
              dense
              label="View All"
              color="primary"
              @click="$router.push('/audit-logs')"
            />
          </div>
        </q-card-section>
        <q-separator />
        <recent-activity-list :limit="10" />
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useDashboardStore } from 'stores/dashboard'
import { useAuthStore } from 'stores/auth'
import { useTenantStore } from 'stores/tenant'
import RecentActivityList from 'components/dashboard/RecentActivityList.vue'

const dashboardStore = useDashboardStore()
const authStore = useAuthStore()
const tenantStore = useTenantStore()

const chartDays = ref(7)

onMounted(async () => {
  await refreshData()
})

async function refreshData() {
  if (!tenantStore.hasTenant) return

  await dashboardStore.fetchStats()
  await dashboardStore.fetchActivityChart(chartDays.value)
}

async function handleChartDaysChange(days) {
  await dashboardStore.fetchActivityChart(days)
}

const chartOptions = computed(() => {
  if (!dashboardStore.activityChartData.length) return null

  return {
    chart: {
      type: 'area',
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 2 },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.3,
      },
    },
    xaxis: {
      categories: dashboardStore.activityChartData.map((d) => d.date),
      labels: {
        formatter: (val) => {
          const date = new Date(val)
          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        },
      },
    },
    yaxis: {
      title: { text: 'Activities' },
      labels: {
        formatter: (val) => Math.floor(val),
      },
    },
    tooltip: {
      x: {
        formatter: (val) => {
          const date = new Date(val)
          return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })
        },
      },
    },
    colors: ['#1976D2'],
  }
})

const chartSeries = computed(() => {
  if (!dashboardStore.activityChartData.length) return []

  return [
    {
      name: 'Activity',
      data: dashboardStore.activityChartData.map((d) => d.count),
    },
  ]
})
</script>
