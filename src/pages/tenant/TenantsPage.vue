<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h4">Tenants</div>
      <q-btn color="primary" label="Create Tenant" icon="add" @click="showCreateDialog = true" />
    </div>

    <q-card>
      <q-card-section v-if="tenantStore.loading" class="text-center">
        <q-spinner color="primary" size="50px" />
      </q-card-section>

      <q-list v-else separator>
        <q-item
          v-for="tenant in tenantStore.tenants"
          :key="tenant.id"
          clickable
          @click="handleTenantClick(tenant)"
          :class="{ 'bg-blue-1': isCurrentTenant(tenant) }"
        >
          <q-item-section avatar>
            <q-avatar color="primary" text-color="white" icon="business" />
          </q-item-section>

          <q-item-section>
            <q-item-label>{{ tenant.name }}</q-item-label>
            <q-item-label caption>{{ tenant.slug }}</q-item-label>
          </q-item-section>

          <q-item-section side>
            <div class="row items-center q-gutter-sm">
              <q-chip v-if="isCurrentTenant(tenant)" color="primary" text-color="white" dense>
                Active
              </q-chip>
              <q-btn flat round dense icon="more_vert" @click.stop>
                <q-menu>
                  <q-list>
                    <q-item clickable v-close-popup @click="handleSwitchTenant(tenant)">
                      <q-item-section avatar>
                        <q-icon name="swap_horiz" />
                      </q-item-section>
                      <q-item-section>Switch to</q-item-section>
                    </q-item>
                    <q-item clickable v-close-popup @click="handleEditTenant(tenant)">
                      <q-item-section avatar>
                        <q-icon name="edit" />
                      </q-item-section>
                      <q-item-section>Edit</q-item-section>
                    </q-item>
                    <q-separator />
                    <q-item
                      clickable
                      v-close-popup
                      @click="handleDeleteTenant(tenant)"
                      v-if="authStore.isSuperAdmin"
                    >
                      <q-item-section avatar>
                        <q-icon name="delete" color="negative" />
                      </q-item-section>
                      <q-item-section class="text-negative">Delete</q-item-section>
                    </q-item>
                  </q-list>
                </q-menu>
              </q-btn>
            </div>
          </q-item-section>
        </q-item>
      </q-list>

      <q-card-section v-if="!tenantStore.loading && tenantStore.tenants.length === 0">
        <q-banner class="bg-grey-2">
          <template v-slot:avatar>
            <q-icon name="info" color="primary" />
          </template>
          No tenants found. Create your first tenant to get started!
        </q-banner>
      </q-card-section>
    </q-card>

    <!-- Create Tenant Dialog -->
    <q-dialog v-model="showCreateDialog">
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Create New Tenant</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="handleCreateTenant" class="q-gutter-md">
            <q-input
              v-model="createForm.name"
              label="Tenant Name"
              outlined
              dense
              :rules="[(val) => !!val || 'Name is required']"
            />

            <q-input
              v-model="createForm.slug"
              label="Slug"
              outlined
              dense
              hint="Lowercase letters, numbers, and hyphens only"
              :rules="[
                (val) => !!val || 'Slug is required',
                (val) => /^[a-z0-9-]+$/.test(val) || 'Invalid slug format',
              ]"
            />

            <div class="row justify-end q-gutter-sm">
              <q-btn label="Cancel" flat v-close-popup />
              <q-btn type="submit" label="Create" color="primary" :loading="tenantStore.loading" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Edit Tenant Dialog -->
    <q-dialog v-model="showEditDialog">
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Edit Tenant</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="handleUpdateTenant" class="q-gutter-md">
            <q-input
              v-model="editForm.name"
              label="Tenant Name"
              outlined
              dense
              :rules="[(val) => !!val || 'Name is required']"
            />

            <q-input
              v-model="editForm.slug"
              label="Slug"
              outlined
              dense
              readonly
              hint="Slug cannot be changed"
            />

            <div class="row justify-end q-gutter-sm">
              <q-btn label="Cancel" flat v-close-popup />
              <q-btn type="submit" label="Update" color="primary" :loading="tenantStore.loading" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'
import { useTenantStore } from 'stores/tenant'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const tenantStore = useTenantStore()

const showCreateDialog = ref(false)
const showEditDialog = ref(false)
const selectedTenant = ref(null)

const createForm = reactive({
  name: '',
  slug: '',
})

const editForm = reactive({
  name: '',
  slug: '',
})

onMounted(async () => {
  await tenantStore.fetchTenants()
})

function isCurrentTenant(tenant) {
  return tenantStore.currentTenant?.id === tenant.id
}

function handleTenantClick(tenant) {
  if (!isCurrentTenant(tenant)) {
    handleSwitchTenant(tenant)
  }
}

async function handleCreateTenant() {
  const result = await tenantStore.createTenant(createForm)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Tenant created successfully',
    })
    showCreateDialog.value = false
    createForm.name = ''
    createForm.slug = ''

    // Offer to switch to new tenant
    $q.dialog({
      title: 'Switch to new tenant?',
      message: `Do you want to switch to "${result.tenant.name}" now?`,
      cancel: true,
      persistent: false,
    }).onOk(async () => {
      await handleSwitchTenant(result.tenant)
    })
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

function handleEditTenant(tenant) {
  selectedTenant.value = tenant
  editForm.name = tenant.name
  editForm.slug = tenant.slug
  showEditDialog.value = true
}

async function handleUpdateTenant() {
  const result = await tenantStore.updateTenant(selectedTenant.value.id, {
    name: editForm.name,
  })

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Tenant updated successfully',
    })
    showEditDialog.value = false
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

async function handleSwitchTenant(tenant) {
  const result = await tenantStore.switchTenant(tenant.id)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: `Switched to ${tenant.name}`,
    })
    router.push('/dashboard')
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

function handleDeleteTenant(tenant) {
  $q.dialog({
    title: 'Delete Tenant',
    message: `Are you sure you want to delete "${tenant.name}"? This action cannot be undone.`,
    cancel: true,
    persistent: false,
    ok: {
      label: 'Delete',
      color: 'negative',
    },
  }).onOk(async () => {
    const result = await tenantStore.deleteTenant(tenant.id)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: 'Tenant deleted successfully',
      })
    } else {
      $q.notify({
        type: 'negative',
        message: result.error,
      })
    }
  })
}
</script>
