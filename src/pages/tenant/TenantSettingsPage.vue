<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h4">Tenant Settings</div>
        <div class="text-caption text-grey-7">Manage your tenant configuration and preferences</div>
      </div>
      <q-btn flat round dense icon="refresh" @click="loadData" :loading="loading">
        <q-tooltip>Refresh</q-tooltip>
      </q-btn>
    </div>

    <!-- Usage Stats -->
    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-caption text-grey-7">Users</div>
            <div class="text-h5 text-weight-bold">
              {{ stats.total_users }} / {{ stats.user_limit }}
            </div>
            <q-linear-progress
              :value="stats.user_percentage / 100"
              color="primary"
              class="q-mt-sm"
            />
            <div class="text-caption q-mt-xs">{{ stats.user_percentage }}% used</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card>
          <q-card-section>
            <div class="text-caption text-grey-7">Files</div>
            <div class="text-h5 text-weight-bold">{{ stats.total_files }}</div>
            <div class="text-caption q-mt-xs">Total files uploaded</div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-caption text-grey-7">Storage</div>
            <div class="text-h5 text-weight-bold">
              {{ stats.storage_used_gb }} GB / {{ stats.storage_limit_gb }} GB
            </div>
            <q-linear-progress
              :value="stats.storage_percentage / 100"
              :color="getStorageColor(stats.storage_percentage)"
              class="q-mt-sm"
            />
            <div class="text-caption q-mt-xs">{{ stats.storage_percentage }}% used</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Settings Tabs -->
    <q-card>
      <q-tabs
        v-model="tab"
        dense
        class="text-grey"
        active-color="primary"
        indicator-color="primary"
        align="left"
      >
        <q-tab name="general" label="General" icon="settings" />
        <q-tab name="branding" label="Branding" icon="palette" />
        <q-tab name="preferences" label="Preferences" icon="tune" />
        <q-tab name="limits" label="Limits" icon="speed" />
        <q-tab name="billing" label="Billing" icon="payment" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <!-- General Settings -->
        <q-tab-panel name="general">
          <div class="text-h6 q-mb-md">General Settings</div>

          <q-form @submit.prevent="handleSaveGeneral" class="q-gutter-md">
            <q-input
              v-model="generalForm.name"
              label="Tenant Name"
              outlined
              dense
              :rules="[(val) => !!val || 'Name is required']"
            >
              <template v-slot:prepend>
                <q-icon name="business" />
              </template>
            </q-input>

            <q-input
              v-model="generalForm.slug"
              label="Slug"
              hint="URL-friendly identifier (lowercase, no spaces)"
              outlined
              dense
              readonly
              disable
            >
              <template v-slot:prepend>
                <q-icon name="link" />
              </template>
            </q-input>

            <q-toggle v-model="generalForm.is_active" label="Active" color="positive" />

            <div class="row justify-end q-gutter-sm q-mt-md">
              <q-btn label="Cancel" flat @click="resetGeneralForm" />
              <q-btn type="submit" label="Save Changes" color="primary" :loading="saving" />
            </div>
          </q-form>
        </q-tab-panel>

        <!-- Branding Settings -->
        <q-tab-panel name="branding">
          <div class="text-h6 q-mb-md">Branding</div>

          <q-form @submit.prevent="handleSaveBranding" class="q-gutter-md">
            <div class="row items-center q-mb-md">
              <div class="col-auto">
                <q-avatar size="80px" color="grey-3">
                  <img v-if="brandingForm.logo_url" :src="brandingForm.logo_url" />
                  <q-icon v-else name="business" size="40px" color="grey-7" />
                </q-avatar>
              </div>
              <div class="col q-ml-md">
                <q-input
                  v-model="brandingForm.logo_url"
                  label="Logo URL"
                  outlined
                  dense
                  placeholder="https://example.com/logo.png"
                >
                  <template v-slot:prepend>
                    <q-icon name="image" />
                  </template>
                </q-input>
                <div class="text-caption text-grey-7 q-mt-xs">
                  Enter the URL of your logo image (recommended size: 200x200px)
                </div>
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="brandingForm.primary_color"
                  label="Primary Color"
                  outlined
                  dense
                  :rules="[(val) => /^#[0-9A-Fa-f]{6}$/.test(val) || 'Invalid hex color']"
                >
                  <template v-slot:prepend>
                    <q-icon name="palette" />
                  </template>
                  <template v-slot:append>
                    <q-icon name="colorize" class="cursor-pointer">
                      <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                        <q-color v-model="brandingForm.primary_color" />
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
                <div
                  class="q-mt-sm q-pa-md rounded-borders"
                  :style="{ backgroundColor: brandingForm.primary_color }"
                >
                  <div class="text-white text-center">Primary Color Preview</div>
                </div>
              </div>

              <div class="col-12 col-sm-6">
                <q-input
                  v-model="brandingForm.secondary_color"
                  label="Secondary Color"
                  outlined
                  dense
                  :rules="[(val) => /^#[0-9A-Fa-f]{6}$/.test(val) || 'Invalid hex color']"
                >
                  <template v-slot:prepend>
                    <q-icon name="palette" />
                  </template>
                  <template v-slot:append>
                    <q-icon name="colorize" class="cursor-pointer">
                      <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                        <q-color v-model="brandingForm.secondary_color" />
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
                <div
                  class="q-mt-sm q-pa-md rounded-borders"
                  :style="{ backgroundColor: brandingForm.secondary_color }"
                >
                  <div class="text-white text-center">Secondary Color Preview</div>
                </div>
              </div>
            </div>

            <div class="row justify-end q-gutter-sm q-mt-md">
              <q-btn label="Cancel" flat @click="resetBrandingForm" />
              <q-btn type="submit" label="Save Changes" color="primary" :loading="saving" />
            </div>
          </q-form>
        </q-tab-panel>

        <!-- Preferences Settings -->
        <q-tab-panel name="preferences">
          <div class="text-h6 q-mb-md">Preferences</div>

          <q-form @submit.prevent="handleSavePreferences" class="q-gutter-md">
            <q-select
              v-model="preferencesForm.timezone"
              :options="timezoneOptions"
              label="Timezone"
              outlined
              dense
              emit-value
              map-options
            >
              <template v-slot:prepend>
                <q-icon name="schedule" />
              </template>
            </q-select>

            <q-select
              v-model="preferencesForm.language"
              :options="languageOptions"
              label="Language"
              outlined
              dense
              emit-value
              map-options
            >
              <template v-slot:prepend>
                <q-icon name="language" />
              </template>
            </q-select>

            <div class="row justify-end q-gutter-sm q-mt-md">
              <q-btn label="Cancel" flat @click="resetPreferencesForm" />
              <q-btn type="submit" label="Save Changes" color="primary" :loading="saving" />
            </div>
          </q-form>
        </q-tab-panel>

        <!-- Limits Settings -->
        <q-tab-panel name="limits">
          <div class="text-h6 q-mb-md">Resource Limits</div>

          <q-form @submit.prevent="handleSaveLimits" class="q-gutter-md">
            <q-input
              v-model.number="limitsForm.max_users"
              label="Maximum Users"
              type="number"
              outlined
              dense
              :rules="[(val) => val > 0 || 'Must be greater than 0']"
            >
              <template v-slot:prepend>
                <q-icon name="people" />
              </template>
              <template v-slot:hint> Current: {{ stats.total_users }} users </template>
            </q-input>

            <q-input
              v-model.number="limitsForm.max_storage_gb"
              label="Maximum Storage (GB)"
              type="number"
              outlined
              dense
              :rules="[(val) => val > 0 || 'Must be greater than 0']"
            >
              <template v-slot:prepend>
                <q-icon name="storage" />
              </template>
              <template v-slot:hint> Current: {{ stats.storage_used_gb }} GB used </template>
            </q-input>

            <div class="row justify-end q-gutter-sm q-mt-md">
              <q-btn label="Cancel" flat @click="resetLimitsForm" />
              <q-btn type="submit" label="Save Changes" color="primary" :loading="saving" />
            </div>
          </q-form>
        </q-tab-panel>

        <!-- Billing Settings -->
        <q-tab-panel name="billing">
          <div class="text-h6 q-mb-md">Billing Information</div>

          <q-form @submit.prevent="handleSaveBilling" class="q-gutter-md">
            <q-input
              v-model="billingForm.billing_email"
              label="Billing Email"
              type="email"
              outlined
              dense
              :rules="[(val) => !val || /.+@.+\..+/.test(val) || 'Invalid email address']"
            >
              <template v-slot:prepend>
                <q-icon name="mail" />
              </template>
              <template v-slot:hint>
                Invoices and billing notifications will be sent to this email
              </template>
            </q-input>

            <div class="row justify-end q-gutter-sm q-mt-md">
              <q-btn label="Cancel" flat @click="resetBillingForm" />
              <q-btn type="submit" label="Save Changes" color="primary" :loading="saving" />
            </div>
          </q-form>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- Danger Zone -->
    <q-card class="q-mt-md bg-red-1">
      <q-card-section>
        <div class="text-h6 text-negative q-mb-md">
          <q-icon name="warning" class="q-mr-sm" />
          Danger Zone
        </div>

        <div class="text-body2 q-mb-md">
          Once you delete a tenant, there is no going back. Please be certain.
        </div>

        <q-btn
          color="negative"
          label="Delete Tenant"
          icon="delete_forever"
          outline
          @click="handleDeleteTenant"
        />
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useTenantStore } from 'stores/tenant'
import { tenantAPI } from 'src/api/tenants'

const $q = useQuasar()
const router = useRouter()
const tenantStore = useTenantStore()

const tab = ref('general')
const loading = ref(false)
const saving = ref(false)

const stats = ref({
  total_users: 0,
  total_files: 0,
  storage_used_gb: 0,
  storage_limit_gb: 10,
  storage_percentage: 0,
  user_limit: 100,
  user_percentage: 0,
})

const generalForm = reactive({
  name: '',
  slug: '',
  is_active: true,
})

const brandingForm = reactive({
  logo_url: '',
  primary_color: '#1976D2',
  secondary_color: '#26A69A',
})

const preferencesForm = reactive({
  timezone: 'UTC',
  language: 'en',
})

const limitsForm = reactive({
  max_users: 100,
  max_storage_gb: 10,
})

const billingForm = reactive({
  billing_email: '',
})

const timezoneOptions = [
  { label: 'UTC', value: 'UTC' },
  { label: 'America/New_York', value: 'America/New_York' },
  { label: 'America/Chicago', value: 'America/Chicago' },
  { label: 'America/Los_Angeles', value: 'America/Los_Angeles' },
  { label: 'Europe/London', value: 'Europe/London' },
  { label: 'Europe/Paris', value: 'Europe/Paris' },
  { label: 'Asia/Tokyo', value: 'Asia/Tokyo' },
  { label: 'Asia/Shanghai', value: 'Asia/Shanghai' },
  { label: 'Australia/Sydney', value: 'Australia/Sydney' },
]

const languageOptions = [
  { label: 'English', value: 'en' },
  { label: 'Spanish', value: 'es' },
  { label: 'French', value: 'fr' },
  { label: 'German', value: 'de' },
  { label: 'Japanese', value: 'ja' },
  { label: 'Chinese', value: 'zh' },
]

onMounted(async () => {
  await loadData()
})

watch(
  () => tenantStore.currentTenant,
  async (newTenant) => {
    if (newTenant) {
      await loadData()
    }
  },
)

async function loadData() {
  if (!tenantStore.currentTenant) {
    $q.notify({
      type: 'warning',
      message: 'Please select a tenant first',
    })
    return
  }

  loading.value = true
  try {
    // Load tenant details
    const tenant = await tenantAPI.getTenant(tenantStore.currentTenant.id)

    // Load stats
    const statsData = await tenantAPI.getTenantStats(tenantStore.currentTenant.id)
    stats.value = statsData

    // Populate forms
    generalForm.name = tenant.name
    generalForm.slug = tenant.slug
    generalForm.is_active = tenant.is_active

    brandingForm.logo_url = tenant.logo_url || ''
    brandingForm.primary_color = tenant.primary_color || '#1976D2'
    brandingForm.secondary_color = tenant.secondary_color || '#26A69A'

    preferencesForm.timezone = tenant.timezone || 'UTC'
    preferencesForm.language = tenant.language || 'en'

    limitsForm.max_users = tenant.max_users || 100
    limitsForm.max_storage_gb = tenant.max_storage_gb || 10

    billingForm.billing_email = tenant.billing_email || ''
  } catch (error) {
    console.error('Failed to load tenant data:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to load tenant data',
    })
  } finally {
    loading.value = false
  }
}

function getStorageColor(percentage) {
  if (percentage < 70) return 'positive'
  if (percentage < 90) return 'warning'
  return 'negative'
}

async function handleSaveGeneral() {
  saving.value = true
  try {
    await tenantAPI.updateTenant(tenantStore.currentTenant.id, {
      name: generalForm.name,
      is_active: generalForm.is_active,
    })

    // Update store
    tenantStore.currentTenant.name = generalForm.name
    tenantStore.currentTenant.is_active = generalForm.is_active

    $q.notify({
      type: 'positive',
      message: 'General settings saved successfully',
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.detail || 'Failed to save settings',
    })
  } finally {
    saving.value = false
  }
}

async function handleSaveBranding() {
  saving.value = true
  try {
    await tenantAPI.updateTenant(tenantStore.currentTenant.id, {
      logo_url: brandingForm.logo_url || null,
      primary_color: brandingForm.primary_color,
      secondary_color: brandingForm.secondary_color,
    })

    $q.notify({
      type: 'positive',
      message: 'Branding settings saved successfully',
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.detail || 'Failed to save branding',
    })
  } finally {
    saving.value = false
  }
}

async function handleSavePreferences() {
  saving.value = true
  try {
    await tenantAPI.updateTenant(tenantStore.currentTenant.id, {
      timezone: preferencesForm.timezone,
      language: preferencesForm.language,
    })

    $q.notify({
      type: 'positive',
      message: 'Preferences saved successfully',
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.detail || 'Failed to save preferences',
    })
  } finally {
    saving.value = false
  }
}

async function handleSaveLimits() {
  saving.value = true
  try {
    await tenantAPI.updateTenant(tenantStore.currentTenant.id, {
      max_users: limitsForm.max_users,
      max_storage_gb: limitsForm.max_storage_gb,
    })

    $q.notify({
      type: 'positive',
      message: 'Resource limits saved successfully',
    })

    // Reload stats
    await loadData()
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.detail || 'Failed to save limits',
    })
  } finally {
    saving.value = false
  }
}

async function handleSaveBilling() {
  saving.value = true
  try {
    await tenantAPI.updateTenant(tenantStore.currentTenant.id, {
      billing_email: billingForm.billing_email || null,
    })

    $q.notify({
      type: 'positive',
      message: 'Billing information saved successfully',
    })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.detail || 'Failed to save billing info',
    })
  } finally {
    saving.value = false
  }
}

function resetGeneralForm() {
  loadData()
}

function resetBrandingForm() {
  loadData()
}

function resetPreferencesForm() {
  loadData()
}

function resetLimitsForm() {
  loadData()
}

function resetBillingForm() {
  loadData()
}

function handleDeleteTenant() {
  $q.dialog({
    title: 'Delete Tenant',
    message: `Are you sure you want to delete "${tenantStore.currentTenant.name}"? This action cannot be undone.`,
    prompt: {
      model: '',
      type: 'text',
      label: `Type "${tenantStore.currentTenant.slug}" to confirm`,
      isValid: (val) => val === tenantStore.currentTenant.slug,
    },
    cancel: true,
    persistent: true,
    ok: {
      label: 'Delete',
      color: 'negative',
    },
  }).onOk(async () => {
    try {
      await tenantStore.deleteTenant(tenantStore.currentTenant.id)
      $q.notify({
        type: 'positive',
        message: 'Tenant deleted successfully',
      })
      router.push('/tenants')
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: error.response?.data?.detail || 'Failed to delete tenant',
      })
    }
  })
}
</script>
