<template>
  <q-chip :color="isConnected ? 'positive' : 'negative'" text-color="white" size="sm" dense>
    <q-icon :name="isConnected ? 'cloud_done' : 'cloud_off'" size="xs" class="q-mr-xs" />
    {{ isConnected ? 'Connected' : 'Disconnected' }}
  </q-chip>
</template>

<script setup>
defineProps({
  isConnected: {
    type: Boolean,
    required: true,
  },
})
</script>
