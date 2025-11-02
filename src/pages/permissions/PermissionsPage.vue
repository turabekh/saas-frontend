<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h4">Permissions Management</div>
    </div>

    <!-- Tabs for Basic and Advanced Permissions -->
    <q-card>
      <q-tabs
        v-model="tab"
        dense
        class="text-grey"
        active-color="primary"
        indicator-color="primary"
        align="justify"
      >
        <q-tab name="basic" label="Basic Permissions (RBAC)" icon="admin_panel_settings" />
        <q-tab name="advanced" label="Resource Permissions" icon="lock_person" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <!-- Basic Permissions Panel -->
        <q-tab-panel name="basic">
          <basic-permissions-tab />
        </q-tab-panel>

        <!-- Advanced Resource Permissions Panel -->
        <q-tab-panel name="advanced">
          <resource-permissions-tab />
        </q-tab-panel>
      </q-tab-panels>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import BasicPermissionsTab from 'components/permissions/BasicPermissionsTab.vue'
import ResourcePermissionsTab from 'components/permissions/ResourcePermissionsTab.vue'

const tab = ref('basic')
</script>
