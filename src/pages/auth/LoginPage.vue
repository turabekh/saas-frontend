<template>
  <q-page class="flex flex-center bg-grey-2">
    <q-card class="auth-card q-pa-md">
      <q-card-section class="text-center">
        <div class="text-h4 text-weight-bold text-primary q-mb-xs">Welcome Back</div>
        <div class="text-subtitle2 text-grey-7">Sign in to your account to continue</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit.prevent="handleLogin" class="q-gutter-md">
          <q-input
            v-model="form.username"
            label="Username"
            outlined
            dense
            :rules="[(val) => !!val || 'Username is required']"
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
            :rules="[(val) => !!val || 'Password is required']"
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

          <div class="row items-center justify-between">
            <q-checkbox v-model="rememberMe" label="Remember me" dense />
            <router-link to="/auth/forgot-password" class="text-primary text-caption">
              Forgot password?
            </router-link>
          </div>

          <q-btn
            type="submit"
            label="Sign In"
            color="primary"
            class="full-width"
            size="md"
            :loading="authStore.loading"
            :disable="authStore.loading"
          />
        </q-form>
      </q-card-section>

      <q-separator />

      <q-card-section class="text-center">
        <div class="text-body2 text-grey-7">
          Don't have an account?
          <router-link to="/auth/register" class="text-primary text-weight-bold">
            Sign Up
          </router-link>
        </div>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'
import { useTenantStore } from 'stores/tenant'

const $q = useQuasar()
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const tenantStore = useTenantStore()

// Form state
const form = reactive({
  username: '',
  password: '',
})

const showPassword = ref(false)
const rememberMe = ref(false)

// Handle login
async function handleLogin() {
  const result = await authStore.login(form)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Login successful!',
      position: 'top',
    })

    // Fetch user's tenants after successful login
    await tenantStore.fetchTenants()

    // Redirect to intended page or dashboard
    const redirect = route.query.redirect || '/dashboard'
    router.push(redirect)
  } else {
    $q.notify({
      type: 'negative',
      message: result.error || 'Login failed',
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
