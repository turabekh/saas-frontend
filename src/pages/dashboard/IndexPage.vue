<template>
  <q-page class="q-pa-md">
    <div class="text-h4 q-mb-md">Dashboard</div>

    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">Welcome!</div>
            <div class="text-subtitle2 text-grey-7">
              {{ authStore.user?.username }}
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">Current Tenant</div>
            <div class="text-subtitle2 text-grey-7">
              {{ tenantStore.tenantName }}
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-4">
        <q-card>
          <q-card-section>
            <div class="text-h6">Quick Actions</div>
            <q-btn
              label="Switch Tenant"
              color="primary"
              flat
              dense
              @click="$router.push('/tenants')"
              class="q-mt-sm"
            />
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { useAuthStore } from 'stores/auth'
import { useTenantStore } from 'stores/tenant'

const authStore = useAuthStore()
const tenantStore = useTenantStore()
</script>
