import { api } from 'boot/axios'

export const tenantAPI = {
  // Get single tenant
  async getTenant(tenantId) {
    const response = await api.get(`/tenants/${tenantId}`)
    return response.data
  },

  // Get all tenants (superadmin only)
  async getAllTenants(skip = 0, limit = 100) {
    const response = await api.get('/tenants', {
      params: { skip, limit },
    })
    return response.data
  },

  // Get my tenants (fetches details for tenant IDs from auth)
  async getMyTenants() {
    // First get tenant IDs from auth endpoint
    const tenantIdsResponse = await api.get('/auth/my-tenants')
    const tenantIds = tenantIdsResponse.data

    // Then fetch details for each tenant
    const tenantPromises = tenantIds.map((id) => api.get(`/tenants/${id}`))
    const tenantResponses = await Promise.all(tenantPromises)

    return tenantResponses.map((response) => response.data)
  },

  // Create new tenant
  async createTenant(data) {
    const response = await api.post('/tenants', data)
    return response.data
  },

  // Update tenant
  async updateTenant(tenantId, data) {
    const response = await api.patch(`/tenants/${tenantId}`, data)
    return response.data
  },

  // Delete tenant
  async deleteTenant(tenantId) {
    await api.delete(`/tenants/${tenantId}`)
  },

  // Get tenant users
  async getTenantUsers(tenantId) {
    const response = await api.get(`/tenants/${tenantId}/users`)
    return response.data
  },

  // Add user to tenant
  async addUserToTenant(tenantId, userId) {
    await api.post(`/tenants/${tenantId}/users/${userId}`)
  },

  // Remove user from tenant
  async removeUserFromTenant(tenantId, userId) {
    await api.delete(`/tenants/${tenantId}/users/${userId}`)
  },
}
