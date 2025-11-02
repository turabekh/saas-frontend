<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="uiStore.toggleLeftDrawer" />

        <q-toolbar-title>
          {{ appName }}
        </q-toolbar-title>

        <!-- Tenant Selector Component -->
        <tenant-selector />

        <q-space />

        <!-- Connection Status -->
        <connection-status class="q-mr-md" />

        <!-- Notification Bell -->
        <notification-bell class="q-mr-sm" />

        <!-- User Menu -->
        <q-btn flat dense round icon="account_circle">
          <q-menu>
            <q-list style="min-width: 200px">
              <q-item>
                <q-item-section avatar>
                  <q-avatar color="primary" text-color="white">
                    {{ authStore.userInitials }}
                  </q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ authStore.user?.username }}</q-item-label>
                  <q-item-label caption>{{ authStore.user?.email }}</q-item-label>
                </q-item-section>
              </q-item>

              <q-separator />

              <q-item clickable v-close-popup @click="$router.push('/profile')">
                <q-item-section avatar>
                  <q-icon name="person" />
                </q-item-section>
                <q-item-section>Profile</q-item-section>
              </q-item>

              <q-item clickable v-close-popup @click="handleLogout">
                <q-item-section avatar>
                  <q-icon name="logout" />
                </q-item-section>
                <q-item-section>Logout</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="uiStore.leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item-label header>Navigation</q-item-label>

        <q-item clickable to="/dashboard">
          <q-item-section avatar>
            <q-icon name="dashboard" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Dashboard</q-item-label>
          </q-item-section>
        </q-item>

        <q-separator />

        <q-item-label header>Management</q-item-label>

        <q-item clickable to="/tenants">
          <q-item-section avatar>
            <q-icon name="business" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Tenants</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/users">
          <q-item-section avatar>
            <q-icon name="people" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Users</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/roles">
          <q-item-section avatar>
            <q-icon name="badge" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Roles</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/permissions">
          <q-item-section avatar>
            <q-icon name="admin_panel_settings" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Permissions</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/files">
          <q-item-section avatar>
            <q-icon name="cloud" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Files</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/invitations">
          <q-item-section avatar>
            <q-icon name="mail" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Invitations</q-item-label>
          </q-item-section>
        </q-item>

        <q-separator />

        <q-item-label header>Account</q-item-label>

        <q-item clickable to="/profile">
          <q-item-section avatar>
            <q-icon name="person" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Profile</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/tenant-settings">
          <q-item-section avatar>
            <q-icon name="settings" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Tenant Settings</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'
import { useTenantStore } from 'stores/tenant'
import { useUIStore } from 'stores/ui'
import websocketManager from 'src/utils/websocketManager'
import TenantSelector from 'components/tenant/TenantSelector.vue'
import NotificationBell from 'components/common/NotificationBell.vue'
import ConnectionStatus from 'components/common/ConnectionStatus.vue'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const tenantStore = useTenantStore()
const uiStore = useUIStore()

const appName = import.meta.env.VITE_APP_NAME || 'MultiTenant SaaS'

onMounted(() => {
  // Initialize WebSocket manager with Quasar instance
  websocketManager.initialize($q)

  // Connect to WebSocket when layout mounts
  if (authStore.isAuthenticated && tenantStore.hasTenant) {
    websocketManager.connect()
  }
})

onUnmounted(() => {
  // Disconnect WebSocket when layout unmounts
  websocketManager.disconnect()
})

// Watch for tenant changes and reconnect
watch(
  () => tenantStore.currentTenant,
  (newTenant, oldTenant) => {
    if (newTenant && newTenant.id !== oldTenant?.id) {
      // Reconnect with new tenant context
      websocketManager.disconnect()
      setTimeout(() => {
        websocketManager.connect()
      }, 500)
    }
  },
)

async function handleLogout() {
  websocketManager.disconnect()
  await authStore.logout()
  tenantStore.clearTenant()
  $q.notify({
    type: 'positive',
    message: 'Logged out successfully',
    position: 'top',
  })
  router.push('/auth/login')
}
</script>
