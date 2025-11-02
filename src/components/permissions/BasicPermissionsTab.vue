<template>
  <div>
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h6">System Permissions</div>
      <q-btn
        color="primary"
        label="Create Permission"
        icon="add"
        @click="showCreateDialog = true"
      />
    </div>

    <q-table
      :rows="permissionStore.permissions"
      :columns="columns"
      row-key="id"
      flat
      bordered
      :loading="permissionStore.loading"
    >
      <template v-slot:body-cell-name="props">
        <q-td :props="props">
          <q-chip color="primary" text-color="white" dense>
            {{ props.row.name }}
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-resource="props">
        <q-td :props="props">
          <q-badge color="info">{{ props.row.resource }}</q-badge>
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td :props="props">
          <q-badge :color="getActionColor(props.row.action)">
            {{ props.row.action }}
          </q-badge>
        </q-td>
      </template>

      <template v-slot:body-cell-description="props">
        <q-td :props="props">
          <div class="ellipsis" style="max-width: 300px">
            {{ props.row.description || 'No description' }}
          </div>
        </q-td>
      </template>

      <template v-slot:body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            dense
            icon="delete"
            color="negative"
            @click="handleDeletePermission(props.row)"
          >
            <q-tooltip>Delete</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!-- Create Permission Dialog -->
    <q-dialog v-model="showCreateDialog">
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">Create Permission</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="handleCreatePermission" class="q-gutter-md">
            <q-select
              v-model="createForm.resource"
              :options="resourceOptions"
              label="Resource Type"
              outlined
              dense
              emit-value
              map-options
              :rules="[(val) => !!val || 'Resource is required']"
            >
              <template v-slot:prepend>
                <q-icon name="category" />
              </template>
            </q-select>

            <q-select
              v-model="createForm.action"
              :options="actionOptions"
              label="Action"
              outlined
              dense
              emit-value
              map-options
              :rules="[(val) => !!val || 'Action is required']"
            >
              <template v-slot:prepend>
                <q-icon name="play_arrow" />
              </template>
            </q-select>

            <q-input
              v-model="generatedName"
              label="Generated Permission Name"
              outlined
              dense
              readonly
              hint="Auto-generated from resource and action"
            >
              <template v-slot:prepend>
                <q-icon name="badge" />
              </template>
            </q-input>

            <q-input
              v-model="createForm.description"
              label="Description"
              type="textarea"
              outlined
              dense
              rows="3"
            />

            <div class="row justify-end q-gutter-sm">
              <q-btn label="Cancel" flat v-close-popup />
              <q-btn
                type="submit"
                label="Create"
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
import { useQuasar } from 'quasar'
import { usePermissionStore } from 'stores/permission'

const $q = useQuasar()
const permissionStore = usePermissionStore()

const showCreateDialog = ref(false)

const createForm = reactive({
  resource: '',
  action: '',
  description: '',
})

const resourceOptions = [
  { label: 'Users', value: 'users' },
  { label: 'Roles', value: 'roles' },
  { label: 'Files', value: 'files' },
  { label: 'Tenants', value: 'tenants' },
  { label: 'Invitations', value: 'invitations' },
  { label: 'Permissions', value: 'permissions' },
]

const actionOptions = [
  { label: 'Create', value: 'create' },
  { label: 'Read', value: 'read' },
  { label: 'Update', value: 'update' },
  { label: 'Delete', value: 'delete' },
  { label: 'List', value: 'list' },
  { label: 'Manage', value: 'manage' },
]

const generatedName = computed(() => {
  if (createForm.resource && createForm.action) {
    return `${createForm.resource}:${createForm.action}`
  }
  return ''
})

const columns = [
  {
    name: 'name',
    label: 'Name',
    align: 'left',
    field: 'name',
    sortable: true,
  },
  {
    name: 'resource',
    label: 'Resource',
    align: 'left',
    field: 'resource',
    sortable: true,
  },
  {
    name: 'action',
    label: 'Action',
    align: 'left',
    field: 'action',
    sortable: true,
  },
  {
    name: 'description',
    label: 'Description',
    align: 'left',
    field: 'description',
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center',
  },
]

onMounted(async () => {
  await permissionStore.fetchPermissions()
})

function getActionColor(action) {
  const colors = {
    create: 'positive',
    read: 'info',
    update: 'warning',
    delete: 'negative',
    list: 'blue',
    manage: 'purple',
  }
  return colors[action] || 'grey'
}

async function handleCreatePermission() {
  const result = await permissionStore.createPermission({
    name: generatedName.value,
    resource: createForm.resource,
    action: createForm.action,
    description: createForm.description,
  })

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Permission created successfully',
    })
    showCreateDialog.value = false
    createForm.resource = ''
    createForm.action = ''
    createForm.description = ''
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

function handleDeletePermission(permission) {
  $q.dialog({
    title: 'Delete Permission',
    message: `Are you sure you want to delete "${permission.name}"?`,
    cancel: true,
    ok: {
      label: 'Delete',
      color: 'negative',
    },
  }).onOk(async () => {
    const result = await permissionStore.deletePermission(permission.id)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: 'Permission deleted successfully',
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
