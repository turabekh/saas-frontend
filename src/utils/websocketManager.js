import { ref } from 'vue'
import { useAuthStore } from 'stores/auth'

class WebSocketManager {
  constructor() {
    this.ws = ref(null)
    this.isConnected = ref(false)
    this.reconnectAttempts = ref(0)
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 3000
    this.heartbeatInterval = null
    this.$q = null
    this.authStore = null
  }

  initialize($q) {
    this.$q = $q
    this.authStore = useAuthStore()
  }

  connect() {
    if (!this.authStore || !this.authStore.token) {
      console.warn('No auth token available for WebSocket connection')
      return
    }

    // Close existing connection if any
    if (this.ws.value) {
      this.ws.value.close()
    }

    const wsUrl = import.meta.env.VITE_API_BASE_URL.replace('http://', 'ws://').replace(
      'https://',
      'wss://',
    )

    const url = `${wsUrl}/ws?token=${this.authStore.token}`

    try {
      this.ws.value = new WebSocket(url)

      this.ws.value.onopen = () => {
        console.log('WebSocket connected')
        this.isConnected.value = true
        this.reconnectAttempts.value = 0

        if (this.$q) {
          this.$q.notify({
            type: 'positive',
            message: 'Real-time updates connected',
            position: 'top-right',
            timeout: 2000,
          })
        }

        this.startHeartbeat()
      }

      this.ws.value.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          this.handleMessage(message)
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      this.ws.value.onerror = (error) => {
        console.error('WebSocket error:', error)
        this.isConnected.value = false
      }

      this.ws.value.onclose = (event) => {
        console.log('WebSocket disconnected', event.code, event.reason)
        this.isConnected.value = false
        this.stopHeartbeat()

        if (event.code !== 1000 && this.reconnectAttempts.value < this.maxReconnectAttempts) {
          this.reconnectAttempts.value++
          console.log(`Reconnecting... Attempt ${this.reconnectAttempts.value}`)
          setTimeout(() => {
            this.connect()
          }, this.reconnectDelay)
        } else if (this.reconnectAttempts.value >= this.maxReconnectAttempts) {
          if (this.$q) {
            this.$q.notify({
              type: 'negative',
              message: 'Lost connection to server',
              position: 'top-right',
            })
          }
        }
      }
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error)
    }
  }

  disconnect() {
    this.stopHeartbeat()
    if (this.ws.value) {
      this.ws.value.close(1000, 'Client disconnect')
      this.ws.value = null
      this.isConnected.value = false
    }
  }

  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws.value && this.isConnected.value) {
        this.send('ping', {})
      }
    }, 30000)
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }

  send(type, payload = {}, channel = null) {
    if (this.ws.value && this.isConnected.value && this.ws.value.readyState === WebSocket.OPEN) {
      const message = {
        type,
        payload,
        channel,
      }
      console.log('Sending WebSocket message:', message)
      this.ws.value.send(JSON.stringify(message))
      return true
    } else {
      console.warn('WebSocket is not connected, cannot send message')
      return false
    }
  }

  handleMessage(message) {
    const { type, data, user_id } = message

    console.log('Received WebSocket message:', { type, data, user_id })

    // Handle pong response
    if (type === 'pong') {
      return
    }

    // Don't show notifications for messages from self
    if (this.authStore && user_id === this.authStore.user?.id) {
      console.log('Ignoring message from self')
      return
    }

    // Show toast notification
    if (this.$q) {
      this.showToastNotification(type, data)
    }

    // Emit custom event for notification bell
    window.dispatchEvent(
      new CustomEvent('ws-message', {
        detail: message,
      }),
    )
  }

  showToastNotification(type, data) {
    const notifications = {
      user_joined: {
        type: 'info',
        message: `${data.username} joined the tenant`,
        icon: 'person_add',
      },
      file_uploaded: {
        type: 'positive',
        message: `New file uploaded: ${data.filename}`,
        icon: 'cloud_upload',
      },
      invitation_sent: {
        type: 'info',
        message: `Invitation sent to ${data.email}`,
        icon: 'mail',
      },
      role_created: {
        type: 'positive',
        message: `New role created: ${data.role_name}`,
        icon: 'badge',
      },
      user_role_assigned: {
        type: 'info',
        message: `Role "${data.role_name}" assigned to ${data.username}`,
        icon: 'badge',
      },
      tenant_updated: {
        type: 'info',
        message: 'Tenant settings updated',
        icon: 'business',
      },
    }

    const notification = notifications[type]
    if (notification) {
      this.$q.notify({
        type: notification.type,
        message: notification.message,
        icon: notification.icon,
        position: 'top-right',
        timeout: 3000,
      })
    }
  }
}

// Create singleton instance
const websocketManager = new WebSocketManager()

export default websocketManager
