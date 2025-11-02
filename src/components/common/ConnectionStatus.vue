<template>
  <q-chip
    :color="websocketManager.isConnected.value ? 'positive' : 'negative'"
    text-color="white"
    size="sm"
    dense
  >
    <q-icon
      :name="websocketManager.isConnected.value ? 'cloud_done' : 'cloud_off'"
      size="xs"
      class="q-mr-xs"
    />
    {{ websocketManager.isConnected.value ? 'Connected' : 'Disconnected' }}
  </q-chip>
</template>

<script setup>
import websocketManager from 'src/utils/websocketManager'
</script>
