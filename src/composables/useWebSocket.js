import { ref } from 'vue'
import { useAuthStore } from 'stores/auth'
import { useQuasar } from 'quasar'

export function useWebSocket() {
  const $q = useQuasar()
  const authStore = useAuthStore()

  const ws = ref(null)
  const isConnected = ref(false)
  const reconnectAttempts = ref(0)
  const maxReconnectAttempts = 5
  const reconnectDelay = 3000
  let heartbeatInterval = null

  function connect() {
    if (!authStore.token) {
      console.warn('No auth token available for WebSocket connection')
      return
    }

    // Close existing connection if any
    if (ws.value) {
      ws.value.close()
    }

    const wsUrl = import.meta.env.VITE_API_BASE_URL.replace('http://', 'ws://').replace(
      'https://',
      'wss://',
    )

    const url = `${wsUrl}/ws?token=${authStore.token}`

    try {
      ws.value = new WebSocket(url)

      ws.value.onopen = () => {
        console.log('WebSocket connected')
        isConnected.value = true
        reconnectAttempts.value = 0

        $q.notify({
          type: 'positive',
          message: 'Real-time updates connected',
          position: 'top-right',
          timeout: 2000,
        })

        // Start heartbeat to keep connection alive
        startHeartbeat()
      }

      ws.value.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          handleMessage(message)
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      ws.value.onerror = (error) => {
        console.error('WebSocket error:', error)
        isConnected.value = false
      }

      ws.value.onclose = (event) => {
        console.log('WebSocket disconnected', event.code, event.reason)
        isConnected.value = false
        stopHeartbeat()

        // Attempt to reconnect if not a normal closure
        if (event.code !== 1000 && reconnectAttempts.value < maxReconnectAttempts) {
          reconnectAttempts.value++
          console.log(`Reconnecting... Attempt ${reconnectAttempts.value}`)
          setTimeout(() => {
            connect()
          }, reconnectDelay)
        } else if (reconnectAttempts.value >= maxReconnectAttempts) {
          $q.notify({
            type: 'negative',
            message: 'Lost connection to server',
            position: 'top-right',
          })
        }
      }
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error)
    }
  }

  function disconnect() {
    stopHeartbeat()
    if (ws.value) {
      ws.value.close(1000, 'Client disconnect') // Normal closure
      ws.value = null
      isConnected.value = false
    }
  }

  function startHeartbeat() {
    // Send ping every 30 seconds to keep connection alive
    heartbeatInterval = setInterval(() => {
      if (ws.value && isConnected.value) {
        send('ping', {})
      }
    }, 30000)
  }

  function stopHeartbeat() {
    if (heartbeatInterval) {
      clearInterval(heartbeatInterval)
      heartbeatInterval = null
    }
  }

  function send(type, payload = {}, channel = null) {
    if (ws.value && isConnected.value && ws.value.readyState === WebSocket.OPEN) {
      const message = {
        type,
        payload,
        channel,
      }
      ws.value.send(JSON.stringify(message))
    } else {
      console.warn('WebSocket is not connected')
    }
  }

  function handleMessage(message) {
    const { type, data, user_id } = message

    console.log('Received WebSocket message:', { type, data })

    // Handle pong response (heartbeat)
    if (type === 'pong') {
      return
    }

    // Don't show notifications for messages from self
    if (user_id === authStore.user?.id) {
      return
    }

    switch (type) {
      case 'user_joined':
        $q.notify({
          type: 'info',
          message: `${data.username} joined the tenant`,
          position: 'top-right',
          icon: 'person_add',
        })
        break

      case 'file_uploaded':
        $q.notify({
          type: 'positive',
          message: `New file uploaded: ${data.filename}`,
          position: 'top-right',
          icon: 'cloud_upload',
        })
        break

      case 'invitation_sent':
        $q.notify({
          type: 'info',
          message: `Invitation sent to ${data.email}`,
          position: 'top-right',
          icon: 'mail',
        })
        break

      case 'role_created':
        $q.notify({
          type: 'positive',
          message: `New role created: ${data.role_name}`,
          position: 'top-right',
          icon: 'badge',
        })
        break

      case 'user_role_assigned':
        $q.notify({
          type: 'info',
          message: `Role "${data.role_name}" assigned to ${data.username}`,
          position: 'top-right',
          icon: 'badge',
        })
        break

      case 'tenant_updated':
        $q.notify({
          type: 'info',
          message: 'Tenant settings updated',
          position: 'top-right',
          icon: 'business',
        })
        break

      default:
        console.log('Unhandled message type:', type)
    }

    // Emit custom event for components to listen to
    window.dispatchEvent(
      new CustomEvent('ws-message', {
        detail: message,
      }),
    )
  }

  return {
    ws,
    isConnected,
    connect,
    disconnect,
    send,
  }
}
