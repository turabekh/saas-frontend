<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h4">Roles</div>
      <q-btn color="primary" label="Create Role" icon="add" @click="showCreateDialog = true" />
    </div>

    <div class="row q-col-gutter-md">
      <div v-for="role in roleStore.roles" :key="role.id" class="col-12 col-md-6 col-lg-4">
        <q-card>
          <q-card-section>
            <div class="row items-center justify-between">
              <div class="text-h6">{{ role.name }}</div>
              <q-btn flat round dense icon="more_vert">
                <q-menu>
                  <q-list>
                    <q-item clickable v-close-popup @click="handleEditRole(role)">
                      <q-item-section avatar>
                        <q-icon name="edit" />
                      </q-item-section>
                      <q-item-section>Edit</q-item-section>
                    </q-item>
                    <q-separator />
                    <q-item clickable v-close-popup @click="handleDeleteRole(role)">
                      <q-item-section avatar>
                        <q-icon name="delete" color="negative" />
                      </q-item-section>
                      <q-item-section class="text-negative">Delete</q-item-section>
                    </q-item>
                  </q-list>
                </q-menu>
              </q-btn>
            </div>
            <div class="text-caption text-grey-7">{{ role.description }}</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Create Role Dialog -->
    <q-dialog v-model="showCreateDialog">
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Create New Role</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="handleCreateRole" class="q-gutter-md">
            <q-input
              v-model="createForm.name"
              label="Role Name"
              outlined
              dense
              :rules="[(val) => !!val || 'Name is required']"
            />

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
              <q-btn type="submit" label="Create" color="primary" :loading="roleStore.loading" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Edit Role Dialog -->
    <q-dialog v-model="showEditDialog">
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Edit Role</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="handleUpdateRole" class="q-gutter-md">
            <q-input
              v-model="editForm.name"
              label="Role Name"
              outlined
              dense
              :rules="[(val) => !!val || 'Name is required']"
            />

            <q-input
              v-model="editForm.description"
              label="Description"
              type="textarea"
              outlined
              dense
              rows="3"
            />

            <div class="row justify-end q-gutter-sm">
              <q-btn label="Cancel" flat v-close-popup />
              <q-btn type="submit" label="Update" color="primary" :loading="roleStore.loading" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRoleStore } from 'stores/role'
import { useTenantStore } from 'stores/tenant'

const $q = useQuasar()
const roleStore = useRoleStore()
const tenantStore = useTenantStore()

const showCreateDialog = ref(false)
const showEditDialog = ref(false)
const selectedRole = ref(null)

const createForm = reactive({
  name: '',
  description: '',
})

const editForm = reactive({
  name: '',
  description: '',
})

onMounted(async () => {
  if (!tenantStore.hasTenant) {
    $q.notify({
      type: 'warning',
      message: 'Please select a tenant first',
    })
    return
  }

  await roleStore.fetchRoles()
})

async function handleCreateRole() {
  const result = await roleStore.createRole(createForm)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Role created successfully',
    })
    showCreateDialog.value = false
    createForm.name = ''
    createForm.description = ''
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

function handleEditRole(role) {
  selectedRole.value = role
  editForm.name = role.name
  editForm.description = role.description
  showEditDialog.value = true
}

async function handleUpdateRole() {
  const result = await roleStore.updateRole(selectedRole.value.id, editForm)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Role updated successfully',
    })
    showEditDialog.value = false
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

function handleDeleteRole(role) {
  $q.dialog({
    title: 'Delete Role',
    message: `Are you sure you want to delete "${role.name}"?`,
    cancel: true,
    ok: {
      label: 'Delete',
      color: 'negative',
    },
  }).onOk(async () => {
    const result = await roleStore.deleteRole(role.id)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: 'Role deleted successfully',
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
