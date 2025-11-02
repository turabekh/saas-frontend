import { api } from 'boot/axios'

export const tenantAPI = {
  // Get all tenants for current user
  async getTenants() {
    const response = await api.get('/tenants')
    return response.data
  },

  // Get single tenant
  async getTenant(tenantId) {
    const response = await api.get(`/tenants/${tenantId}`)
    return response.data
  },

  // Create new tenant
  async createTenant(data) {
    const response = await api.post('/tenants', data)
    return response.data
  },

  // Update tenant
  async updateTenant(tenantId, data) {
    const response = await api.put(`/tenants/${tenantId}`, data)
    return response.data
  },

  // Delete tenant
  async deleteTenant(tenantId) {
    await api.delete(`/tenants/${tenantId}`)
  },

  // Switch to tenant
  async switchTenant(tenantId) {
    const response = await api.post('/auth/switch-tenant', { tenant_id: tenantId })
    return response.data
  },
}
