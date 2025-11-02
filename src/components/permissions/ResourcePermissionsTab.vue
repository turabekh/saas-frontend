<template>
  <div>
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6">Resource-Level Permissions</div>
        <div class="text-caption text-grey-7">
          Grant or revoke specific permissions for individual resources
        </div>
      </div>
      <q-btn color="primary" label="Grant Permission" icon="add" @click="showGrantDialog = true" />
    </div>

    <!-- Filter by User -->
    <q-select
      v-model="selectedUser"
      :options="userOptions"
      label="Filter by User"
      outlined
      dense
      clearable
      emit-value
      map-options
      @update:model-value="handleUserFilter"
      class="q-mb-md"
      style="max-width: 300px"
    >
      <template v-slot:prepend>
        <q-icon name="person" />
      </template>
    </q-select>

    <!-- Resource Permissions Table -->
    <q-table
      :rows="filteredPermissions"
      :columns="resourceColumns"
      row-key="id"
      flat
      bordered
      :loading="permissionStore.loading"
    >
      <template v-slot:body-cell-user="props">
        <q-td :props="props">
          <div class="row items-center">
            <q-avatar color="primary" text-color="white" size="32px" class="q-mr-sm">
              {{ getUserInitials(props.row.user_id) }}
            </q-avatar>
            <div>{{ getUserName(props.row.user_id) }}</div>
          </div>
        </q-td>
      </template>

      <template v-slot:body-cell-resource="props">
        <q-td :props="props">
          <div>
            <q-chip size="sm" color="info" text-color="white">
              {{ props.row.resource_type }}
            </q-chip>
          </div>
          <div v-if="props.row.resource_id" class="text-caption text-grey-7">
            ID: {{ props.row.resource_id }}
          </div>
          <div v-else class="text-caption text-grey-7">
            All {{ props.row.resource_type }} resources
          </div>
        </q-td>
      </template>

      <template v-slot:body-cell-permission="props">
        <q-td :props="props">
          <q-chip :color="props.row.granted ? 'positive' : 'negative'" text-color="white" dense>
            {{ props.row.granted ? '✓ ' : '✗ ' }}{{ props.row.permission }}
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-expires="props">
        <q-td :props="props">
          <div v-if="props.row.expires_at">
            {{ formatDate(props.row.expires_at) }}
          </div>
          <div v-else class="text-grey-7">Never</div>
        </q-td>
      </template>

      <template v-slot:body-cell-conditions="props">
        <q-td :props="props">
          <q-chip v-if="props.row.conditions" size="sm" outline color="warning">
            Has Conditions
            <q-tooltip>
              {{ props.row.conditions }}
            </q-tooltip>
          </q-chip>
          <div v-else class="text-grey-7">None</div>
        </q-td>
      </template>

      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            dense
            icon="block"
            color="negative"
            @click="handleRevokePermission(props.row)"
          >
            <q-tooltip>Revoke</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!-- Grant Permission Dialog -->
    <q-dialog v-model="showGrantDialog">
      <q-card style="min-width: 600px">
        <q-card-section>
          <div class="text-h6">Grant Resource Permission</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="handleGrantPermission" class="q-gutter-md">
            <q-select
              v-model="grantForm.user_id"
              :options="userOptions"
              label="User"
              outlined
              dense
              emit-value
              map-options
              :rules="[(val) => !!val || 'User is required']"
            >
              <template v-slot:prepend>
                <q-icon name="person" />
              </template>
            </q-select>

            <q-select
              v-model="grantForm.resource_type"
              :options="resourceTypeOptions"
              label="Resource Type"
              outlined
              dense
              emit-value
              map-options
              :rules="[(val) => !!val || 'Resource type is required']"
            >
              <template v-slot:prepend>
                <q-icon name="category" />
              </template>
            </q-select>

            <q-input
              v-model="grantForm.resource_id"
              label="Resource ID (Optional)"
              hint="Leave empty to apply to all resources of this type"
              outlined
              dense
            >
              <template v-slot:prepend>
                <q-icon name="fingerprint" />
              </template>
            </q-input>

            <q-select
              v-model="grantForm.permission"
              :options="permissionActionOptions"
              label="Permission"
              outlined
              dense
              emit-value
              map-options
              :rules="[(val) => !!val || 'Permission is required']"
            >
              <template v-slot:prepend>
                <q-icon name="lock" />
              </template>
            </q-select>

            <q-input
              v-model="grantForm.expires_at"
              label="Expires At (Optional)"
              type="datetime-local"
              outlined
              dense
            >
              <template v-slot:prepend>
                <q-icon name="schedule" />
              </template>
            </q-input>

            <q-expansion-item
              label="Advanced: ABAC Conditions (JSON)"
              icon="code"
              header-class="text-primary"
            >
              <q-input
                v-model="grantForm.conditionsJson"
                type="textarea"
                outlined
                dense
                rows="5"
                hint='Example: {"department": "engineering", "level": {"operator": "gte", "value": 3}}'
              />
            </q-expansion-item>

            <div class="row justify-end q-gutter-sm">
              <q-btn label="Cancel" flat v-close-popup />
              <q-btn
                type="submit"
                label="Grant Permission"
                color="primary"
                :loading="permissionStore.loading"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useQuasar, date } from 'quasar'
import { usePermissionStore } from 'src/stores/permission'
import { useUserStore } from 'src/stores/user'

const $q = useQuasar()
const permissionStore = usePermissionStore()
const userStore = useUserStore()

const showGrantDialog = ref(false)
const selectedUser = ref(null)

const grantForm = reactive({
  user_id: '',
  resource_type: '',
  resource_id: '',
  permission: '',
  expires_at: '',
  conditionsJson: '',
})

const resourceColumns = [
  {
    name: 'user',
    label: 'User',
    align: 'left',
    field: 'user_id',
  },
  {
    name: 'resource',
    label: 'Resource',
    align: 'left',
    field: 'resource_type',
  },
  {
    name: 'permission',
    label: 'Permission',
    align: 'left',
    field: 'permission',
  },
  {
    name: 'expires',
    label: 'Expires',
    align: 'left',
    field: 'expires_at',
  },
  {
    name: 'conditions',
    label: 'Conditions',
    align: 'center',
    field: 'conditions',
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center',
  },
]

const resourceTypeOptions = [
  { label: 'User', value: 'user' },
  { label: 'Role', value: 'role' },
  { label: 'File', value: 'file' },
  { label: 'Tenant', value: 'tenant' },
  { label: 'Invitation', value: 'invitation' },
]

const permissionActionOptions = [
  { label: 'Create', value: 'create' },
  { label: 'Read', value: 'read' },
  { label: 'Update', value: 'update' },
  { label: 'Delete', value: 'delete' },
  { label: 'Manage', value: 'manage' },
]

const userOptions = computed(() => {
  return userStore.users.map((user) => ({
    label: `${user.username} (${user.email})`,
    value: user.id,
  }))
})

const filteredPermissions = computed(() => {
  if (!selectedUser.value) {
    return permissionStore.resourcePermissions
  }
  return permissionStore.resourcePermissions.filter((p) => p.user_id === selectedUser.value)
})

onMounted(async () => {
  await userStore.fetchUsers()
  // Load all resource permissions for the tenant
  if (userStore.users.length > 0) {
    // You might want to fetch for all users or a specific set
    // For now, we'll just initialize the state
  }
})

function getUserName(userId) {
  const user = userStore.users.find((u) => u.id === userId)
  return user ? user.username : 'Unknown'
}

function getUserInitials(userId) {
  const name = getUserName(userId)
  return name.substring(0, 2).toUpperCase()
}

function formatDate(dateString) {
  if (!dateString) return 'Never'
  return date.formatDate(dateString, 'YYYY-MM-DD HH:mm')
}

async function handleUserFilter(userId) {
  if (userId) {
    await permissionStore.fetchUserResourcePermissions(userId)
  }
}

async function handleGrantPermission() {
  let conditions = null

  if (grantForm.conditionsJson) {
    try {
      conditions = JSON.parse(grantForm.conditionsJson)
    } catch (error) {
      console.error('Invalid JSON for conditions:', error)
      $q.notify({
        type: 'negative',
        message: 'Invalid JSON in conditions field',
      })
      return
    }
  }

  const result = await permissionStore.grantResourcePermission({
    user_id: grantForm.user_id,
    resource_type: grantForm.resource_type,
    resource_id: grantForm.resource_id || null,
    permission: grantForm.permission,
    expires_at: grantForm.expires_at || null,
    conditions: conditions,
  })

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Permission granted successfully',
    })
    showGrantDialog.value = false
    // Reset form
    Object.keys(grantForm).forEach((key) => {
      grantForm[key] = ''
    })
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

function handleRevokePermission(permission) {
  $q.dialog({
    title: 'Revoke Permission',
    message: `Are you sure you want to revoke "${permission.permission}" for ${getUserName(permission.user_id)}?`,
    cancel: true,
    ok: {
      label: 'Revoke',
      color: 'negative',
    },
  }).onOk(async () => {
    const result = await permissionStore.revokeResourcePermission({
      user_id: permission.user_id,
      resource_type: permission.resource_type,
      resource_id: permission.resource_id,
      permission: permission.permission,
    })

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: 'Permission revoked successfully',
      })
      // Refresh the list
      if (selectedUser.value) {
        await permissionStore.fetchUserResourcePermissions(selectedUser.value)
      }
    } else {
      $q.notify({
        type: 'negative',
        message: result.error,
      })
    }
  })
}
</script>
