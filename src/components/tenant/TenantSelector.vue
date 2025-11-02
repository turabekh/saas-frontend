<template>
  <q-btn v-if="tenantStore.tenantsCount > 0" flat dense no-caps class="q-px-md">
    <div class="row items-center no-wrap">
      <q-icon name="business" size="20px" class="q-mr-sm" />
      <div class="text-weight-medium">
        {{ tenantStore.tenantName }}
      </div>
      <q-icon name="arrow_drop_down" size="24px" />
    </div>

    <q-menu>
      <q-list style="min-width: 250px">
        <q-item-label header>Switch Tenant</q-item-label>

        <q-item
          v-for="tenant in tenantStore.tenants"
          :key="tenant.id"
          clickable
          v-close-popup
          @click="handleSwitchTenant(tenant)"
          :active="isCurrentTenant(tenant)"
        >
          <q-item-section avatar>
            <q-avatar color="primary" text-color="white" size="32px">
              {{ tenant.name.substring(0, 2).toUpperCase() }}
            </q-avatar>
          </q-item-section>

          <q-item-section>
            <q-item-label>{{ tenant.name }}</q-item-label>
            <q-item-label caption>{{ tenant.slug }}</q-item-label>
          </q-item-section>

          <q-item-section side v-if="isCurrentTenant(tenant)">
            <q-icon name="check_circle" color="positive" />
          </q-item-section>
        </q-item>

        <q-separator />

        <q-item clickable v-close-popup @click="$router.push('/tenants')">
          <q-item-section avatar>
            <q-icon name="settings" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Manage Tenants</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>

  <q-btn v-else flat dense label="Create Tenant" icon="add" @click="$router.push('/tenants')" />
</template>

<script setup>
import { onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useTenantStore } from 'stores/tenant'

const $q = useQuasar()
const router = useRouter()
const tenantStore = useTenantStore()

onMounted(async () => {
  // Fetch tenants if not already loaded
  if (tenantStore.tenants.length === 0) {
    await tenantStore.fetchTenants()
  }
})

function isCurrentTenant(tenant) {
  return tenantStore.currentTenant?.id === tenant.id
}

async function handleSwitchTenant(tenant) {
  if (isCurrentTenant(tenant)) return

  const result = await tenantStore.switchTenant(tenant.id)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: `Switched to ${tenant.name}`,
      timeout: 1000,
    })

    // Reload current page to refresh data for new tenant
    router.go(0)
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}
</script>
