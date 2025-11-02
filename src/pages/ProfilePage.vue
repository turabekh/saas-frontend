<template>
  <q-page class="q-pa-md">
    <div class="row justify-center">
      <div class="col-12 col-md-8">
        <q-card>
          <q-card-section>
            <div class="text-h5">Profile</div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <div class="row q-col-gutter-md">
              <div class="col-12">
                <q-input v-model="authStore.user.email" label="Email" outlined readonly />
              </div>
              <div class="col-12">
                <q-input v-model="authStore.user.username" label="Username" outlined readonly />
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section>
            <div class="text-subtitle1 q-mb-md">Change Password</div>
            <q-form @submit.prevent="handlePasswordChange" class="q-gutter-md">
              <q-input
                v-model="passwordForm.currentPassword"
                type="password"
                label="Current Password"
                outlined
                dense
              />
              <q-input
                v-model="passwordForm.newPassword"
                type="password"
                label="New Password"
                outlined
                dense
              />
              <q-btn type="submit" label="Update Password" color="primary" :loading="loading" />
            </q-form>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'

const $q = useQuasar()
const authStore = useAuthStore()

const loading = ref(false)
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
})

async function handlePasswordChange() {
  loading.value = true
  const result = await authStore.updatePassword(
    passwordForm.currentPassword,
    passwordForm.newPassword,
  )
  loading.value = false

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Password updated successfully',
    })
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}
</script>
