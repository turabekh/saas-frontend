import { api } from 'boot/axios'

export const permissionAPI = {
  // Get all permissions
  async getPermissions(params = {}) {
    const response = await api.get('/permissions', { params })
    return response.data
  },

  // Create permission
  async createPermission(data) {
    const response = await api.post('/permissions', data)
    return response.data
  },
}
