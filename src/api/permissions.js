import { api } from 'boot/axios'

export const permissionAPI = {
  // ========== Basic Permissions (RBAC) ==========

  // Get all permissions
  async getPermissions() {
    const response = await api.get('/permissions')
    return response.data
  },

  // Create permission - parse name into resource:action
  async createPermission(data) {
    // Parse "resource:action" format if name contains ":"
    let payload = { ...data }

    if (data.name && data.name.includes(':')) {
      const [resource, action] = data.name.split(':')
      payload = {
        name: data.name,
        description: data.description || '',
        resource: resource.trim(),
        action: action.trim(),
      }
    } else if (data.name && data.name.includes('.')) {
      // Also support "resource.action" format
      const [resource, action] = data.name.split('.')
      payload = {
        name: data.name,
        description: data.description || '',
        resource: resource.trim(),
        action: action.trim(),
      }
    } else {
      payload = {
        name: data.name,
        description: data.description || '',
        resource: data.resource || data.name,
        action: data.action || 'read',
      }
    }

    const response = await api.post('/permissions', payload)
    return response.data
  },

  // Get single permission
  async getPermission(permissionId) {
    const response = await api.get(`/permissions/${permissionId}`)
    return response.data
  },

  // Delete permission
  async deletePermission(permissionId) {
    await api.delete(`/permissions/${permissionId}`)
  },

  // ========== Advanced Resource Permissions ==========

  // Grant resource permission to user
  async grantResourcePermission(data) {
    const response = await api.post('/advanced-permissions/grant', data)
    return response.data
  },

  // Revoke resource permission from user
  async revokeResourcePermission(data) {
    const response = await api.post('/advanced-permissions/revoke', data)
    return response.data
  },

  // Check if user has permission for resource
  async checkResourcePermission(data) {
    const response = await api.post('/advanced-permissions/check', data)
    return response.data
  },

  // Get all resource permissions for a user
  async getUserResourcePermissions(userId) {
    const response = await api.get(`/advanced-permissions/user/${userId}`)
    return response.data
  },

  // Get current user's permissions for a specific resource
  async getPermissionsForResource(resourceType, resourceId) {
    const response = await api.get(`/advanced-permissions/resource/${resourceType}/${resourceId}`)
    return response.data
  },
}
