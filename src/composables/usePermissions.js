import { usePermissionStore } from 'stores/permission'

export function usePermissions() {
  const permissionStore = usePermissionStore()

  async function can(resourceType, permission, resourceId = null, context = null) {
    const result = await permissionStore.checkResourcePermission(
      resourceType,
      permission,
      resourceId,
      context,
    )
    return result.hasPermission
  }

  async function canAny(resourceType, permissions, resourceId = null) {
    for (const permission of permissions) {
      const result = await can(resourceType, permission, resourceId)
      if (result) return true
    }
    return false
  }

  async function canAll(resourceType, permissions, resourceId = null) {
    for (const permission of permissions) {
      const result = await can(resourceType, permission, resourceId)
      if (!result) return false
    }
    return true
  }

  return {
    can,
    canAny,
    canAll,
  }
}
