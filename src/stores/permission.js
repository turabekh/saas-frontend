import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { permissionAPI } from 'src/api/permissions'

export const usePermissionStore = defineStore('permission', () => {
  // State
  const permissions = ref([]) // Basic permissions
  const resourcePermissions = ref([]) // Advanced resource permissions
  const loading = ref(false)

  // Getters
  const permissionsByName = computed(() => {
    return permissions.value.reduce((acc, perm) => {
      acc[perm.name] = perm
      return acc
    }, {})
  })

  const resourcePermissionsByUser = computed(() => {
    const grouped = {}
    resourcePermissions.value.forEach((perm) => {
      if (!grouped[perm.user_id]) {
        grouped[perm.user_id] = []
      }
      grouped[perm.user_id].push(perm)
    })
    return grouped
  })

  const resourcePermissionsByType = computed(() => {
    const grouped = {}
    resourcePermissions.value.forEach((perm) => {
      if (!grouped[perm.resource_type]) {
        grouped[perm.resource_type] = []
      }
      grouped[perm.resource_type].push(perm)
    })
    return grouped
  })

  const permissionCount = computed(() => permissions.value.length)

  // ========== Basic Permissions Actions ==========

  async function fetchPermissions() {
    loading.value = true
    try {
      const data = await permissionAPI.getPermissions()
      permissions.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch permissions:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch permissions',
      }
    } finally {
      loading.value = false
    }
  }

  async function createPermission(data) {
    loading.value = true
    try {
      const permission = await permissionAPI.createPermission(data)
      permissions.value.push(permission)
      return { success: true, permission }
    } catch (error) {
      console.error('Failed to create permission:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to create permission',
      }
    } finally {
      loading.value = false
    }
  }

  async function deletePermission(permissionId) {
    loading.value = true
    try {
      await permissionAPI.deletePermission(permissionId)
      permissions.value = permissions.value.filter((p) => p.id !== permissionId)
      return { success: true }
    } catch (error) {
      console.error('Failed to delete permission:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to delete permission',
      }
    } finally {
      loading.value = false
    }
  }

  // ========== Advanced Resource Permissions Actions ==========

  async function grantResourcePermission(data) {
    loading.value = true
    try {
      const permission = await permissionAPI.grantResourcePermission(data)
      resourcePermissions.value.push(permission)
      return { success: true, permission }
    } catch (error) {
      console.error('Failed to grant resource permission:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to grant permission',
      }
    } finally {
      loading.value = false
    }
  }

  async function revokeResourcePermission(data) {
    loading.value = true
    try {
      const permission = await permissionAPI.revokeResourcePermission(data)
      resourcePermissions.value.push(permission)
      return { success: true, permission }
    } catch (error) {
      console.error('Failed to revoke resource permission:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to revoke permission',
      }
    } finally {
      loading.value = false
    }
  }

  async function checkResourcePermission(
    resourceType,
    permission,
    resourceId = null,
    context = null,
  ) {
    try {
      const result = await permissionAPI.checkResourcePermission({
        resource_type: resourceType,
        permission: permission,
        resource_id: resourceId,
        context: context,
      })
      return { success: true, hasPermission: result.has_permission }
    } catch (error) {
      console.error('Failed to check permission:', error)
      return { success: false, hasPermission: false }
    }
  }

  async function fetchUserResourcePermissions(userId) {
    loading.value = true
    try {
      const data = await permissionAPI.getUserResourcePermissions(userId)
      resourcePermissions.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch user resource permissions:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch permissions',
      }
    } finally {
      loading.value = false
    }
  }

  async function getPermissionsForResource(resourceType, resourceId) {
    try {
      const result = await permissionAPI.getPermissionsForResource(resourceType, resourceId)
      return { success: true, permissions: result.permissions }
    } catch (error) {
      console.error('Failed to get permissions for resource:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to get permissions',
      }
    }
  }

  function clearPermissions() {
    permissions.value = []
    resourcePermissions.value = []
  }

  return {
    permissions,
    resourcePermissions,
    loading,
    permissionsByName,
    resourcePermissionsByUser,
    resourcePermissionsByType,
    permissionCount,
    fetchPermissions,
    createPermission,
    deletePermission,
    grantResourcePermission,
    revokeResourcePermission,
    checkResourcePermission,
    fetchUserResourcePermissions,
    getPermissionsForResource,
    clearPermissions,
  }
})
