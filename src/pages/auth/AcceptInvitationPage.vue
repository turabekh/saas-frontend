<template>
  <q-page class="flex flex-center bg-grey-2">
    <q-card class="auth-card q-pa-md">
      <q-card-section v-if="loading" class="text-center">
        <q-spinner color="primary" size="50px" />
        <div class="q-mt-md">Loading invitation...</div>
      </q-card-section>

      <template v-else-if="invitation">
        <q-card-section class="text-center">
          <q-icon name="mail" size="64px" color="primary" class="q-mb-md" />
          <div class="text-h5 text-weight-bold q-mb-xs">Accept Invitation</div>
          <div class="text-subtitle2 text-grey-7">
            You've been invited to join <strong>{{ invitation.tenant_name }}</strong>
          </div>
        </q-card-section>

        <q-card-section>
          <q-banner class="bg-blue-1 q-mb-md">
            <div class="text-body2">
              <div><strong>Email:</strong> {{ invitation.email }}</div>
              <div v-if="invitation.role_name">
                <strong>Role:</strong> {{ invitation.role_name }}
              </div>
              <div><strong>Invited by:</strong> {{ invitation.invited_by_username }}</div>
            </div>
          </q-banner>

          <q-form @submit.prevent="handleAccept" class="q-gutter-md">
            <q-input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              label="Create Password"
              outlined
              dense
              :rules="[
                (val) => !!val || 'Password is required',
                (val) => val.length >= 8 || 'Password must be at least 8 characters',
              ]"
            >
              <template v-slot:prepend>
                <q-icon name="lock" />
              </template>
              <template v-slot:append>
                <q-icon
                  :name="showPassword ? 'visibility' : 'visibility_off'"
                  class="cursor-pointer"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>

            <q-input
              v-model="form.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              label="Confirm Password"
              outlined
              dense
              :rules="[
                (val) => !!val || 'Please confirm your password',
                (val) => val === form.password || 'Passwords do not match',
              ]"
            >
              <template v-slot:prepend>
                <q-icon name="lock" />
              </template>
              <template v-slot:append>
                <q-icon
                  :name="showConfirmPassword ? 'visibility' : 'visibility_off'"
                  class="cursor-pointer"
                  @click="showConfirmPassword = !showConfirmPassword"
                />
              </template>
            </q-input>

            <q-btn
              type="submit"
              label="Accept Invitation"
              color="primary"
              class="full-width"
              size="md"
              :loading="accepting"
            />
          </q-form>
        </q-card-section>
      </template>

      <q-card-section v-else class="text-center">
        <q-icon name="error" size="64px" color="negative" class="q-mb-md" />
        <div class="text-h6 q-mb-sm">Invalid Invitation</div>
        <div class="text-body2 text-grey-7 q-mb-md">
          This invitation link is invalid or has expired.
        </div>
        <q-btn label="Go to Login" color="primary" flat @click="$router.push('/auth/login')" />
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useInvitationStore } from 'stores/invitation'
import { useAuthStore } from 'stores/auth'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const invitationStore = useInvitationStore()
const authStore = useAuthStore()

const loading = ref(true)
const accepting = ref(false)
const invitation = ref(null)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const form = reactive({
  password: '',
  confirmPassword: '',
})

onMounted(async () => {
  const token = route.params.token

  const result = await invitationStore.getInvitationByToken(token)

  if (result.success) {
    invitation.value = result.invitation
  }

  loading.value = false
})

async function handleAccept() {
  accepting.value = true

  const result = await invitationStore.acceptInvitation(route.params.token, form.password)

  accepting.value = false

  if (result.success) {
    // Set tokens from response
    authStore.setTokens(result.data)
    await authStore.fetchUser()

    $q.notify({
      type: 'positive',
      message: 'Invitation accepted! Welcome aboard!',
    })

    router.push('/dashboard')
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}
</script>

<style scoped>
.auth-card {
  width: 100%;
  max-width: 500px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
</style>
