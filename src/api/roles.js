import { api } from 'boot/axios'

export const roleAPI = {
  // Get all roles in current tenant
  async getRoles(params = {}) {
    const response = await api.get('/roles', { params })
    return response.data
  },

  // Get single role with permissions
  async getRole(roleId) {
    const response = await api.get(`/roles/${roleId}`)
    return response.data
  },

  // Create role
  async createRole(data) {
    const response = await api.post('/roles', data)
    return response.data
  },

  // Update role
  async updateRole(roleId, data) {
    const response = await api.put(`/roles/${roleId}`, data)
    return response.data
  },

  // Delete role
  async deleteRole(roleId) {
    await api.delete(`/roles/${roleId}`)
  },

  // Assign permission to role
  async assignPermission(roleId, permissionId) {
    await api.post(`/roles/${roleId}/permissions/${permissionId}`)
  },

  // Remove permission from role
  async removePermission(roleId, permissionId) {
    await api.delete(`/roles/${roleId}/permissions/${permissionId}`)
  },
}
