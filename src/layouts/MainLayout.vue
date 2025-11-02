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

    <!-- In the q-drawer section, update the q-list: -->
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
      </q-list>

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
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'
import { useTenantStore } from 'stores/tenant'
import { useUIStore } from 'stores/ui'
import TenantSelector from 'components/tenant/TenantSelector.vue'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const tenantStore = useTenantStore()
const uiStore = useUIStore()

const appName = import.meta.env.VITE_APP_NAME || 'MultiTenant SaaS'

async function handleLogout() {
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
