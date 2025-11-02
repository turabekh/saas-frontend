import { usePermissionStore } from 'stores/permission'

export default {
  mounted: async (el, binding) => {
    const { resource, action, resourceId } = binding.value
    const permissionStore = usePermissionStore()

    const result = await permissionStore.checkResourcePermission(resource, action, resourceId)

    if (!result.hasPermission) {
      el.style.display = 'none'
    }
  },
}
