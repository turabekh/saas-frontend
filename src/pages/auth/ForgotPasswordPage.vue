<template>
  <q-page class="flex flex-center bg-grey-2">
    <q-card class="auth-card q-pa-md">
      <q-card-section class="text-center">
        <q-icon name="lock_reset" size="64px" color="primary" class="q-mb-md" />
        <div class="text-h5 text-weight-bold q-mb-xs">Forgot Password?</div>
        <div class="text-subtitle2 text-grey-7">
          Enter your email and we'll send you a reset link
        </div>
      </q-card-section>

      <q-card-section v-if="!emailSent">
        <q-form @submit.prevent="handleForgotPassword" class="q-gutter-md">
          <q-input
            v-model="email"
            label="Email"
            type="email"
            outlined
            dense
            :rules="[
              (val) => !!val || 'Email is required',
              (val) => /.+@.+\..+/.test(val) || 'Invalid email format',
            ]"
            lazy-rules
          >
            <template v-slot:prepend>
              <q-icon name="email" />
            </template>
          </q-input>

          <q-btn
            type="submit"
            label="Send Reset Link"
            color="primary"
            class="full-width"
            size="md"
            :loading="loading"
            :disable="loading"
          />
        </q-form>
      </q-card-section>

      <q-card-section v-else class="text-center">
        <q-icon name="check_circle" size="64px" color="positive" class="q-mb-md" />
        <div class="text-body1 q-mb-md">
          If an account exists with <strong>{{ email }}</strong
          >, you will receive a password reset link shortly.
        </div>
        <q-btn label="Back to Login" color="primary" flat @click="router.push('/auth/login')" />
      </q-card-section>

      <q-separator v-if="!emailSent" />

      <q-card-section v-if="!emailSent" class="text-center">
        <router-link to="/auth/login" class="text-primary">
          <q-icon name="arrow_back" size="xs" />
          Back to Login
        </router-link>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const loading = ref(false)
const emailSent = ref(false)

async function handleForgotPassword() {
  loading.value = true
  try {
    const result = await authStore.requestPasswordReset(email.value)
    if (result.success) {
      emailSent.value = true
    } else {
      // Still show success for security (don't reveal if email exists)
      emailSent.value = true
    }
  } catch (error) {
    console.error('Forgot password error:', error)
    $q.notify({
      type: 'negative',
      message: 'Something went wrong. Please try again.',
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-card {
  width: 100%;
  max-width: 400px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
</style>
