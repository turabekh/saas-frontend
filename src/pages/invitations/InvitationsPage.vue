<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h4">Invitations</div>
      <q-btn color="primary" label="Send Invitation" icon="mail" @click="showInviteDialog = true" />
    </div>

    <q-card>
      <q-tabs
        v-model="tab"
        dense
        class="text-grey"
        active-color="primary"
        indicator-color="primary"
        align="left"
      >
        <q-tab name="all" label="All" />
        <q-tab name="pending" label="Pending" />
        <q-tab name="accepted" label="Accepted" />
        <q-tab name="expired" label="Expired" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <q-tab-panel
          v-for="tabName in ['all', 'pending', 'accepted', 'expired']"
          :key="tabName"
          :name="tabName"
        >
          <q-table
            :rows="filteredInvitations(tabName)"
            :columns="columns"
            row-key="id"
            :loading="invitationStore.loading"
            flat
          >
            <template v-slot:body-cell-email="props">
              <q-td :props="props">
                <div>
                  <div class="text-weight-medium">{{ props.row.email }}</div>
                </div>
              </q-td>
            </template>

            <template v-slot:body-cell-role="props">
              <q-td :props="props">
                <q-chip v-if="props.row.role_id" dense color="blue-grey-2" text-color="blue-grey-9">
                  Role ID: {{ props.row.role_id }}
                </q-chip>
                <span v-else class="text-grey-7">No role</span>
              </q-td>
            </template>

            <template v-slot:body-cell-status="props">
              <q-td :props="props">
                <q-chip
                  :color="invitationStore.getStatusColor(props.row.status)"
                  text-color="white"
                  dense
                  :icon="invitationStore.getStatusIcon(props.row.status)"
                >
                  {{ props.row.status }}
                </q-chip>
              </q-td>
            </template>

            <template v-slot:body-cell-expires_at="props">
              <q-td :props="props">
                {{ formatDate(props.row.expires_at) }}
              </q-td>
            </template>

            <template v-slot:body-cell-actions="props">
              <q-td :props="props">
                <q-btn flat round dense icon="more_vert">
                  <q-menu>
                    <q-list>
                      <q-item
                        v-if="props.row.status === 'pending'"
                        clickable
                        v-close-popup
                        @click="handleCopyLink(props.row)"
                      >
                        <q-item-section avatar>
                          <q-icon name="link" />
                        </q-item-section>
                        <q-item-section>Copy Link</q-item-section>
                      </q-item>

                      <q-separator v-if="props.row.status === 'pending'" />

                      <q-item
                        v-if="props.row.status === 'pending'"
                        clickable
                        v-close-popup
                        @click="handleCancel(props.row)"
                      >
                        <q-item-section avatar>
                          <q-icon name="cancel" color="negative" />
                        </q-item-section>
                        <q-item-section class="text-negative">Cancel</q-item-section>
                      </q-item>

                      <q-item
                        v-if="props.row.status !== 'pending'"
                        clickable
                        v-close-popup
                        @click="handleViewDetails(props.row)"
                      >
                        <q-item-section avatar>
                          <q-icon name="info" />
                        </q-item-section>
                        <q-item-section>View Details</q-item-section>
                      </q-item>
                    </q-list>
                  </q-menu>
                </q-btn>
              </q-td>
            </template>
          </q-table>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- Send Invitation Dialog -->
    <q-dialog v-model="showInviteDialog">
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">Send Invitation</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="handleSendInvitation" class="q-gutter-md">
            <q-input
              v-model="inviteForm.email"
              label="Email Address"
              type="email"
              outlined
              dense
              :rules="[
                (val) => !!val || 'Email is required',
                (val) => /.+@.+\..+/.test(val) || 'Invalid email format',
              ]"
            >
              <template v-slot:prepend>
                <q-icon name="email" />
              </template>
            </q-input>

            <q-select
              v-model="inviteForm.roleId"
              :options="roleOptions"
              label="Assign Role (Optional)"
              outlined
              dense
              clearable
              emit-value
              map-options
            >
              <template v-slot:prepend>
                <q-icon name="badge" />
              </template>
            </q-select>

            <div class="row justify-end q-gutter-sm">
              <q-btn label="Cancel" flat v-close-popup />
              <q-btn
                type="submit"
                label="Send Invitation"
                color="primary"
                icon="send"
                :loading="invitationStore.loading"
              />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Invitation Details Dialog -->
    <q-dialog v-model="showDetailsDialog">
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Invitation Details</div>
        </q-card-section>

        <q-separator />

        <q-card-section v-if="selectedInvitation">
          <q-list>
            <q-item>
              <q-item-section>
                <q-item-label caption>Email</q-item-label>
                <q-item-label>{{ selectedInvitation.email }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label caption>Status</q-item-label>
                <q-item-label>
                  <q-chip
                    :color="invitationStore.getStatusColor(selectedInvitation.status)"
                    text-color="white"
                    dense
                  >
                    {{ selectedInvitation.status }}
                  </q-chip>
                </q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="selectedInvitation.role_id">
              <q-item-section>
                <q-item-label caption>Role ID</q-item-label>
                <q-item-label>{{ selectedInvitation.role_id }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label caption>Sent At</q-item-label>
                <q-item-label>{{ formatDate(selectedInvitation.created_at) }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label caption>Expires At</q-item-label>
                <q-item-label>{{ formatDate(selectedInvitation.expires_at) }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item v-if="selectedInvitation.accepted_at">
              <q-item-section>
                <q-item-label caption>Accepted At</q-item-label>
                <q-item-label>{{ formatDate(selectedInvitation.accepted_at) }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Close" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useQuasar, date, copyToClipboard } from 'quasar'
import { useInvitationStore } from 'stores/invitation'
import { useRoleStore } from 'stores/role'
import { useTenantStore } from 'stores/tenant'

const $q = useQuasar()
const invitationStore = useInvitationStore()
const roleStore = useRoleStore()
const tenantStore = useTenantStore()

const tab = ref('all')
const showInviteDialog = ref(false)
const showDetailsDialog = ref(false)
const selectedInvitation = ref(null)

const inviteForm = reactive({
  email: '',
  roleId: null,
})

const columns = [
  {
    name: 'email',
    label: 'Email',
    align: 'left',
    field: 'email',
    sortable: true,
  },
  {
    name: 'role',
    label: 'Role',
    align: 'left',
    field: 'role_id',
  },
  {
    name: 'status',
    label: 'Status',
    align: 'center',
    field: 'status',
    sortable: true,
  },
  {
    name: 'expires_at',
    label: 'Expires',
    align: 'left',
    field: 'expires_at',
    sortable: true,
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'center',
  },
]

const roleOptions = computed(() => {
  return roleStore.roles.map((role) => ({
    label: role.name,
    value: role.id,
  }))
})

function filteredInvitations(tabName) {
  if (tabName === 'all') return invitationStore.invitations
  return invitationStore.invitations.filter((inv) => inv.status === tabName)
}

onMounted(async () => {
  if (!tenantStore.hasTenant) {
    $q.notify({
      type: 'warning',
      message: 'Please select a tenant first',
    })
    return
  }

  await Promise.all([invitationStore.fetchInvitations(), roleStore.fetchRoles()])
})

function formatDate(dateString) {
  return date.formatDate(dateString, 'MMM DD, YYYY HH:mm')
}

async function handleSendInvitation() {
  const payload = {
    email: inviteForm.email,
  }

  if (inviteForm.roleId) {
    payload.role_id = inviteForm.roleId
  }

  const result = await invitationStore.createInvitation(payload)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Invitation sent successfully',
    })
    showInviteDialog.value = false
    inviteForm.email = ''
    inviteForm.roleId = null
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

async function handleCopyLink(invitation) {
  const inviteLink = `${window.location.origin}/auth/accept-invitation/${invitation.token}`

  try {
    await copyToClipboard(inviteLink)
    $q.notify({
      type: 'positive',
      message: 'Invitation link copied to clipboard',
    })
  } catch (error) {
    console.error('Failed to copy link:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to copy link',
    })
  }
}

function handleCancel(invitation) {
  $q.dialog({
    title: 'Cancel Invitation',
    message: `Are you sure you want to cancel the invitation for ${invitation.email}?`,
    cancel: true,
    ok: {
      label: 'Cancel Invitation',
      color: 'negative',
    },
  }).onOk(async () => {
    const result = await invitationStore.cancelInvitation(invitation.id)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: 'Invitation cancelled successfully',
      })
    } else {
      $q.notify({
        type: 'negative',
        message: result.error,
      })
    }
  })
}

function handleViewDetails(invitation) {
  selectedInvitation.value = invitation
  showDetailsDialog.value = true
}
</script>
