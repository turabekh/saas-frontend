<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h4">Users</div>
      <q-btn
        color="primary"
        label="Invite User"
        icon="person_add"
        @click="$router.push('/invitations')"
      />
    </div>

    <q-card>
      <q-card-section>
        <q-input v-model="search" placeholder="Search users..." outlined dense clearable>
          <template v-slot:prepend>
            <q-icon name="search" />
          </template>
        </q-input>
      </q-card-section>

      <q-separator />

      <q-table
        :rows="filteredUsers"
        :columns="columns"
        row-key="id"
        :loading="userStore.loading"
        flat
      >
        <template v-slot:body-cell-username="props">
          <q-td :props="props">
            <div class="row items-center">
              <q-avatar color="primary" text-color="white" size="32px" class="q-mr-sm">
                {{ props.row.username.substring(0, 2).toUpperCase() }}
              </q-avatar>
              <div>
                <div class="text-weight-medium">{{ props.row.username }}</div>
                <div class="text-caption text-grey-7">{{ props.row.email }}</div>
              </div>
            </div>
          </q-td>
        </template>

        <template v-slot:body-cell-status="props">
          <q-td :props="props">
            <q-chip :color="props.row.is_active ? 'positive' : 'negative'" text-color="white" dense>
              {{ props.row.is_active ? 'Active' : 'Inactive' }}
            </q-chip>
          </q-td>
        </template>

        <template v-slot:body-cell-superadmin="props">
          <q-td :props="props">
            <q-icon v-if="props.row.is_superadmin" name="verified" color="primary" size="sm" />
          </q-td>
        </template>

        <template v-slot:body-cell-actions="props">
          <q-td :props="props">
            <q-btn flat round dense icon="more_vert">
              <q-menu>
                <q-list>
                  <q-item clickable v-close-popup @click="handleManageRoles(props.row)">
                    <q-item-section avatar>
                      <q-icon name="badge" />
                    </q-item-section>
                    <q-item-section>Manage Roles</q-item-section>
                  </q-item>

                  <q-item
                    clickable
                    v-close-popup
                    @click="handleToggleStatus(props.row)"
                    v-if="!props.row.is_superadmin"
                  >
                    <q-item-section avatar>
                      <q-icon :name="props.row.is_active ? 'block' : 'check_circle'" />
                    </q-item-section>
                    <q-item-section>
                      {{ props.row.is_active ? 'Deactivate' : 'Activate' }}
                    </q-item-section>
                  </q-item>
                </q-list>
              </q-menu>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Manage Roles Dialog -->
    <q-dialog v-model="showRolesDialog">
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">Manage Roles - {{ selectedUser?.username }}</div>
        </q-card-section>

        <q-separator />

        <q-card-section style="max-height: 400px" class="scroll">
          <div class="q-mb-md">
            <div class="text-subtitle2 q-mb-sm">Current Roles</div>
            <div v-if="userRoles.length > 0" class="row q-gutter-sm">
              <q-chip
                v-for="role in userRoles"
                :key="role.id"
                removable
                color="primary"
                text-color="white"
                @remove="handleRemoveRole(role)"
              >
                {{ role.name }}
              </q-chip>
            </div>
            <div v-else class="text-grey-7">No roles assigned</div>
          </div>

          <q-separator class="q-my-md" />

          <div>
            <div class="text-subtitle2 q-mb-sm">Available Roles</div>
            <q-list>
              <q-item
                v-for="role in availableRoles"
                :key="role.id"
                clickable
                @click="handleAssignRole(role)"
              >
                <q-item-section>
                  <q-item-label>{{ role.name }}</q-item-label>
                  <q-item-label caption>{{ role.description }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-btn flat round dense icon="add" color="primary" />
                </q-item-section>
              </q-item>
            </q-list>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right">
          <q-btn flat label="Close" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useUserStore } from 'stores/user'
import { useRoleStore } from 'stores/role'
import { useTenantStore } from 'stores/tenant'

const $q = useQuasar()
const userStore = useUserStore()
const roleStore = useRoleStore()
const tenantStore = useTenantStore()

const search = ref('')
const showRolesDialog = ref(false)
const selectedUser = ref(null)
const userRoles = ref([])

const columns = [
  {
    name: 'username',
    label: 'User',
    align: 'left',
    field: 'username',
    sortable: true,
  },
  {
    name: 'status',
    label: 'Status',
    align: 'center',
    field: 'is_active',
    sortable: true,
  },
  {
    name: 'superadmin',
    label: 'Admin',
    align: 'center',
    field: 'is_superadmin',
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center',
  },
]

const filteredUsers = computed(() => {
  if (!search.value) return userStore.users

  const searchLower = search.value.toLowerCase()
  return userStore.users.filter(
    (user) =>
      user.username.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower),
  )
})

const availableRoles = computed(() => {
  const userRoleIds = userRoles.value.map((r) => r.id)
  return roleStore.roles.filter((r) => !userRoleIds.includes(r.id))
})

onMounted(async () => {
  if (!tenantStore.hasTenant) {
    $q.notify({
      type: 'warning',
      message: 'Please select a tenant first',
    })
    return
  }

  await Promise.all([userStore.fetchUsers(), roleStore.fetchRoles()])
})

async function handleManageRoles(user) {
  selectedUser.value = user
  showRolesDialog.value = true

  const result = await userStore.getUserRoles(user.id)
  if (result.success) {
    userRoles.value = result.roles
  }
}

async function handleAssignRole(role) {
  const result = await userStore.assignRole(selectedUser.value.id, role.id)

  if (result.success) {
    userRoles.value.push(role)
    $q.notify({
      type: 'positive',
      message: 'Role assigned successfully',
    })
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

async function handleRemoveRole(role) {
  $q.dialog({
    title: 'Remove Role',
    message: `Remove "${role.name}" from ${selectedUser.value.username}?`,
    cancel: true,
  }).onOk(async () => {
    const result = await userStore.removeRole(selectedUser.value.id, role.id)

    if (result.success) {
      userRoles.value = userRoles.value.filter((r) => r.id !== role.id)
      $q.notify({
        type: 'positive',
        message: 'Role removed successfully',
      })
    } else {
      $q.notify({
        type: 'negative',
        message: result.error,
      })
    }
  })
}

async function handleToggleStatus(user) {
  const action = user.is_active ? 'deactivate' : 'activate'

  $q.dialog({
    title: `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
    message: `Are you sure you want to ${action} ${user.username}?`,
    cancel: true,
  }).onOk(async () => {
    const result = user.is_active
      ? await userStore.deactivateUser(user.id)
      : await userStore.activateUser(user.id)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: `User ${action}d successfully`,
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
