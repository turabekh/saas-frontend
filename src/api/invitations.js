import { api } from 'boot/axios'

export const invitationAPI = {
  // Create invitation (POST /invitations)
  async createInvitation(data) {
    const response = await api.post('/invitations', data)
    return response.data
  },

  // Get all invitations (GET /invitations)
  async getInvitations() {
    const response = await api.get('/invitations')
    return response.data
  },

  // Accept invitation (POST /invitations/accept)
  async acceptInvitation(data) {
    const response = await api.post('/invitations/accept', data)
    return response.data
  },

  // Cancel invitation (DELETE /invitations/{invitation_id})
  async cancelInvitation(invitationId) {
    await api.delete(`/invitations/${invitationId}`)
  },
}
