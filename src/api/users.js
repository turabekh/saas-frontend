import { api } from 'boot/axios'

export const userAPI = {
  // Get all users in current tenant
  async getUsers(params = {}) {
    const response = await api.get('/users', { params })
    return response.data
  },

  // Get single user
  async getUser(userId) {
    const response = await api.get(`/users/${userId}`)
    return response.data
  },

  // Update user
  async updateUser(userId, data) {
    const response = await api.put(`/users/${userId}`, data)
    return response.data
  },

  // Deactivate user
  async deactivateUser(userId) {
    const response = await api.post(`/users/${userId}/deactivate`)
    return response.data
  },

  // Activate user
  async activateUser(userId) {
    const response = await api.post(`/users/${userId}/activate`)
    return response.data
  },

  // Get user roles in current tenant
  async getUserRoles(userId) {
    const response = await api.get(`/users/${userId}/roles`)
    return response.data
  },

  // Assign role to user
  async assignRole(userId, roleId) {
    await api.post(`/users/${userId}/roles/${roleId}`)
  },

  // Remove role from user
  async removeRole(userId, roleId) {
    await api.delete(`/users/${userId}/roles/${roleId}`)
  },
}
