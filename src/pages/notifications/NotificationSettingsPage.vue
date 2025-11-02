<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h4">Notification Settings</div>
        <div class="text-caption text-grey-7">Manage how you receive notifications</div>
      </div>
      <q-btn
        flat
        round
        dense
        icon="refresh"
        @click="loadPreferences"
        :loading="notificationStore.loading"
      >
        <q-tooltip>Refresh</q-tooltip>
      </q-btn>
    </div>

    <q-card v-if="preferences">
      <q-tabs
        v-model="tab"
        dense
        class="text-grey"
        active-color="primary"
        indicator-color="primary"
        align="left"
      >
        <q-tab name="email" label="Email" icon="mail" />
        <q-tab name="push" label="Push" icon="notifications_active" />
        <q-tab name="inapp" label="In-App" icon="notifications" />
        <q-tab name="sms" label="SMS" icon="sms" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <!-- Email Notifications -->
        <q-tab-panel name="email">
          <div class="text-h6 q-mb-md">Email Notifications</div>
          <div class="text-body2 text-grey-7 q-mb-md">Receive notifications via email</div>

          <q-list>
            <q-item>
              <q-item-section>
                <q-item-label>Enable Email Notifications</q-item-label>
                <q-item-label caption> Master switch for all email notifications </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.email_enabled"
                  color="primary"
                  @update:model-value="handleSave"
                />
              </q-item-section>
            </q-item>

            <q-separator />

            <q-item :disable="!preferences.email_enabled">
              <q-item-section>
                <q-item-label>Invitations</q-item-label>
                <q-item-label caption> When someone invites you to a tenant </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.email_invitations"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.email_enabled"
                />
              </q-item-section>
            </q-item>

            <q-item :disable="!preferences.email_enabled">
              <q-item-section>
                <q-item-label>Mentions</q-item-label>
                <q-item-label caption> When someone mentions you </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.email_mentions"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.email_enabled"
                />
              </q-item-section>
            </q-item>

            <q-item :disable="!preferences.email_enabled">
              <q-item-section>
                <q-item-label>File Shared</q-item-label>
                <q-item-label caption> When someone shares a file with you </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.email_file_shared"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.email_enabled"
                />
              </q-item-section>
            </q-item>

            <q-item :disable="!preferences.email_enabled">
              <q-item-section>
                <q-item-label>Role Changed</q-item-label>
                <q-item-label caption> When your role is changed </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.email_role_changed"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.email_enabled"
                />
              </q-item-section>
            </q-item>

            <q-separator />

            <q-item :disable="!preferences.email_enabled">
              <q-item-section>
                <q-item-label>Email Digest</q-item-label>
                <q-item-label caption> How often to receive email summaries </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-select
                  v-model="preferences.email_digest"
                  :options="digestOptions"
                  outlined
                  dense
                  style="min-width: 150px"
                  @update:model-value="handleSave"
                  :disable="!preferences.email_enabled"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>

        <!-- Push Notifications -->
        <q-tab-panel name="push">
          <div class="text-h6 q-mb-md">Push Notifications</div>
          <div class="text-body2 text-grey-7 q-mb-md">
            Receive push notifications on your device
          </div>

          <q-list>
            <q-item>
              <q-item-section>
                <q-item-label>Enable Push Notifications</q-item-label>
                <q-item-label caption> Master switch for all push notifications </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.push_enabled"
                  color="primary"
                  @update:model-value="handleSave"
                />
              </q-item-section>
            </q-item>

            <q-separator />

            <q-item :disable="!preferences.push_enabled">
              <q-item-section>
                <q-item-label>Invitations</q-item-label>
                <q-item-label caption> When someone invites you to a tenant </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.push_invitations"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.push_enabled"
                />
              </q-item-section>
            </q-item>

            <q-item :disable="!preferences.push_enabled">
              <q-item-section>
                <q-item-label>Mentions</q-item-label>
                <q-item-label caption> When someone mentions you </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.push_mentions"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.push_enabled"
                />
              </q-item-section>
            </q-item>

            <q-item :disable="!preferences.push_enabled">
              <q-item-section>
                <q-item-label>File Shared</q-item-label>
                <q-item-label caption> When someone shares a file with you </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.push_file_shared"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.push_enabled"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>

        <!-- In-App Notifications -->
        <q-tab-panel name="inapp">
          <div class="text-h6 q-mb-md">In-App Notifications</div>
          <div class="text-body2 text-grey-7 q-mb-md">
            Receive notifications within the application
          </div>

          <q-list>
            <q-item>
              <q-item-section>
                <q-item-label>Enable In-App Notifications</q-item-label>
                <q-item-label caption> Master switch for all in-app notifications </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.inapp_enabled"
                  color="primary"
                  @update:model-value="handleSave"
                />
              </q-item-section>
            </q-item>

            <q-separator />

            <q-item :disable="!preferences.inapp_enabled">
              <q-item-section>
                <q-item-label>Invitations</q-item-label>
                <q-item-label caption> When someone invites you to a tenant </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.inapp_invitations"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.inapp_enabled"
                />
              </q-item-section>
            </q-item>

            <q-item :disable="!preferences.inapp_enabled">
              <q-item-section>
                <q-item-label>Mentions</q-item-label>
                <q-item-label caption> When someone mentions you </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.inapp_mentions"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.inapp_enabled"
                />
              </q-item-section>
            </q-item>

            <q-item :disable="!preferences.inapp_enabled">
              <q-item-section>
                <q-item-label>File Shared</q-item-label>
                <q-item-label caption> When someone shares a file with you </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.inapp_file_shared"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.inapp_enabled"
                />
              </q-item-section>
            </q-item>

            <q-item :disable="!preferences.inapp_enabled">
              <q-item-section>
                <q-item-label>Role Changed</q-item-label>
                <q-item-label caption> When your role is changed </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.inapp_role_changed"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.inapp_enabled"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>

        <!-- SMS Notifications -->
        <q-tab-panel name="sms">
          <div class="text-h6 q-mb-md">SMS Notifications</div>
          <div class="text-body2 text-grey-7 q-mb-md">Receive critical notifications via SMS</div>

          <q-banner class="bg-warning text-white q-mb-md">
            <template v-slot:avatar>
              <q-icon name="info" />
            </template>
            SMS notifications are only sent for critical security alerts
          </q-banner>

          <q-list>
            <q-item>
              <q-item-section>
                <q-item-label>Enable SMS Notifications</q-item-label>
                <q-item-label caption> Master switch for all SMS notifications </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.sms_enabled"
                  color="primary"
                  @update:model-value="handleSave"
                />
              </q-item-section>
            </q-item>

            <q-separator />

            <q-item :disable="!preferences.sms_enabled">
              <q-item-section>
                <q-item-label>Security Alerts</q-item-label>
                <q-item-label caption>
                  Important security notifications (login attempts, password changes)
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-toggle
                  v-model="preferences.sms_security_alerts"
                  color="primary"
                  @update:model-value="handleSave"
                  :disable="!preferences.sms_enabled"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <!-- Loading State -->
    <q-card v-else class="text-center q-pa-xl">
      <q-spinner color="primary" size="50px" />
      <div class="q-mt-md text-grey-7">Loading preferences...</div>
    </q-card>

    <!-- Test Notification Button -->
    <q-card class="q-mt-md">
      <q-card-section>
        <div class="text-h6 q-mb-md">Test Notifications</div>
        <div class="text-body2 text-grey-7 q-mb-md">
          Send a test notification to see how it appears
        </div>
        <q-btn
          color="primary"
          label="Send Test Notification"
          icon="send"
          @click="handleSendTestNotification"
        />
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useNotificationStore } from 'stores/notification'
import { debounce } from 'quasar'

const $q = useQuasar()
const notificationStore = useNotificationStore()

const tab = ref('email')
const preferences = ref(null)
const saving = ref(false)

const digestOptions = [
  { label: 'Instant', value: 'instant' },
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Never', value: 'never' },
]

onMounted(async () => {
  await loadPreferences()
})

async function loadPreferences() {
  const result = await notificationStore.fetchPreferences()
  if (result.success) {
    preferences.value = { ...result.data }
  }
}

// Debounced save function
const handleSave = debounce(async () => {
  if (!preferences.value) return

  saving.value = true
  const result = await notificationStore.updatePreferences(preferences.value)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Preferences saved',
      position: 'top-right',
      timeout: 1000,
    })
  } else {
    $q.notify({
      type: 'negative',
      message: result.error || 'Failed to save preferences',
      position: 'top-right',
    })
  }
  saving.value = false
}, 500)

function handleSendTestNotification() {
  // Add a test notification
  notificationStore.addNotification({
    id: Date.now(),
    type: 'system',
    title: 'Test Notification',
    message: 'This is a test notification to show how notifications appear.',
    priority: 'normal',
    action_url: '/notifications',
    action_label: 'View All',
  })

  $q.notify({
    type: 'info',
    message: 'Test notification sent',
    caption: 'Check your notification bell',
    position: 'top-right',
    icon: 'notifications',
  })
}
</script>
