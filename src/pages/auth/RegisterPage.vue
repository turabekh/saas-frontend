<template>
  <q-page class="flex flex-center bg-grey-2">
    <q-card class="auth-card q-pa-md">
      <q-card-section class="text-center">
        <div class="text-h4 text-weight-bold text-primary q-mb-xs">Create Account</div>
        <div class="text-subtitle2 text-grey-7">Sign up to get started</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit.prevent="handleRegister" class="q-gutter-md">
          <q-input
            v-model="form.email"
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

          <q-input
            v-model="form.username"
            label="Username"
            outlined
            dense
            :rules="[
              (val) => !!val || 'Username is required',
              (val) => val.length >= 3 || 'Username must be at least 3 characters',
            ]"
            lazy-rules
          >
            <template v-slot:prepend>
              <q-icon name="person" />
            </template>
          </q-input>

          <q-input
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            label="Password"
            outlined
            dense
            :rules="[
              (val) => !!val || 'Password is required',
              (val) => val.length >= 8 || 'Password must be at least 8 characters',
            ]"
            lazy-rules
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
            lazy-rules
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

          <q-checkbox
            v-model="acceptTerms"
            dense
            :rules="[(val) => !!val || 'You must accept the terms']"
          >
            <template v-slot:default>
              <div class="text-caption">
                I agree to the
                <a href="#" class="text-primary">Terms & Conditions</a>
              </div>
            </template>
          </q-checkbox>

          <q-btn
            type="submit"
            label="Create Account"
            color="primary"
            class="full-width"
            size="md"
            :loading="authStore.loading"
            :disable="authStore.loading || !acceptTerms"
          />
        </q-form>
      </q-card-section>

      <q-separator />

      <q-card-section class="text-center">
        <div class="text-body2 text-grey-7">
          Already have an account?
          <router-link to="/auth/login" class="text-primary text-weight-bold">
            Sign In
          </router-link>
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

// Form state
const form = reactive({
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
})

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const acceptTerms = ref(false)

// Handle registration
async function handleRegister() {
  const result = await authStore.register({
    email: form.email,
    username: form.username,
    password: form.password,
  })

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Account created successfully!',
      position: 'top',
    })
    router.push('/dashboard')
  } else {
    $q.notify({
      type: 'negative',
      message: result.error || 'Registration failed',
      position: 'top',
    })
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
