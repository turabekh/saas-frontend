import { api } from 'boot/axios'

export const tenantAPI = {
  async getTenant(tenantId) {
    const response = await api.get(`/tenants/${tenantId}`)
    return response.data
  },

  async getAllTenants(skip = 0, limit = 100) {
    const response = await api.get('/tenants', {
      params: { skip, limit },
    })
    return response.data
  },

  async getMyTenants() {
    const tenantIdsResponse = await api.get('/auth/my-tenants')
    const tenantIds = tenantIdsResponse.data

    const tenantPromises = tenantIds.map((id) => api.get(`/tenants/${id}`))
    const tenantResponses = await Promise.all(tenantPromises)

    return tenantResponses.map((response) => response.data)
  },

  async createTenant(data) {
    const response = await api.post('/tenants', data)
    return response.data
  },

  async updateTenant(tenantId, data) {
    const response = await api.patch(`/tenants/${tenantId}`, data)
    return response.data
  },

  async deleteTenant(tenantId) {
    await api.delete(`/tenants/${tenantId}`)
  },

  async getTenantUsers(tenantId) {
    const response = await api.get(`/tenants/${tenantId}/users`)
    return response.data
  },

  async addUserToTenant(tenantId, userId) {
    await api.post(`/tenants/${tenantId}/users/${userId}`)
  },

  async removeUserFromTenant(tenantId, userId) {
    await api.delete(`/tenants/${tenantId}/users/${userId}`)
  },

  // Add stats endpoint
  async getTenantStats(tenantId) {
    const response = await api.get(`/tenants/${tenantId}/stats`)
    return response.data
  },
}
