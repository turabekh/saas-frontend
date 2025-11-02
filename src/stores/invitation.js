import { defineStore } from 'pinia'
import { ref } from 'vue'
import { invitationAPI } from 'src/api/invitations'

export const useInvitationStore = defineStore('invitation', () => {
  // State
  const invitations = ref([])
  const loading = ref(false)

  // Actions
  async function createInvitation(data) {
    loading.value = true
    try {
      const invitation = await invitationAPI.createInvitation(data)
      invitations.value.unshift(invitation)
      return { success: true, invitation }
    } catch (error) {
      console.error('Failed to create invitation:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to create invitation',
      }
    } finally {
      loading.value = false
    }
  }

  async function fetchInvitations() {
    loading.value = true
    try {
      const data = await invitationAPI.getInvitations()
      invitations.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch invitations:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch invitations',
      }
    } finally {
      loading.value = false
    }
  }

  async function acceptInvitation(token, password) {
    loading.value = true
    try {
      const result = await invitationAPI.acceptInvitation({
        token,
        password,
      })
      return { success: true, data: result }
    } catch (error) {
      console.error('Failed to accept invitation:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to accept invitation',
      }
    } finally {
      loading.value = false
    }
  }

  async function cancelInvitation(invitationId) {
    loading.value = true
    try {
      await invitationAPI.cancelInvitation(invitationId)
      invitations.value = invitations.value.filter((i) => i.id !== invitationId)
      return { success: true }
    } catch (error) {
      console.error('Failed to cancel invitation:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to cancel invitation',
      }
    } finally {
      loading.value = false
    }
  }

  function getStatusColor(status) {
    switch (status) {
      case 'pending':
        return 'warning'
      case 'accepted':
        return 'positive'
      case 'expired':
        return 'negative'
      case 'cancelled':
        return 'grey'
      default:
        return 'grey'
    }
  }

  function getStatusIcon(status) {
    switch (status) {
      case 'pending':
        return 'schedule'
      case 'accepted':
        return 'check_circle'
      case 'expired':
        return 'error'
      case 'cancelled':
        return 'cancel'
      default:
        return 'help'
    }
  }

  return {
    invitations,
    loading,
    createInvitation,
    fetchInvitations,
    acceptInvitation,
    cancelInvitation,
    getStatusColor,
    getStatusIcon,
  }
})
