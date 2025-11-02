import { defineStore } from 'pinia'
import { ref } from 'vue'
import { roleAPI } from 'src/api/roles'

export const useRoleStore = defineStore('role', () => {
  // State
  const roles = ref([])
  const loading = ref(false)

  // Actions
  async function fetchRoles(params = {}) {
    loading.value = true
    try {
      const data = await roleAPI.getRoles(params)
      roles.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch roles:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch roles',
      }
    } finally {
      loading.value = false
    }
  }

  async function createRole(data) {
    loading.value = true
    try {
      const role = await roleAPI.createRole(data)
      roles.value.push(role)
      return { success: true, role }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to create role',
      }
    } finally {
      loading.value = false
    }
  }

  async function updateRole(roleId, data) {
    loading.value = true
    try {
      const role = await roleAPI.updateRole(roleId, data)
      const index = roles.value.findIndex((r) => r.id === roleId)
      if (index !== -1) {
        roles.value[index] = role
      }
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to update role',
      }
    } finally {
      loading.value = false
    }
  }

  async function deleteRole(roleId) {
    loading.value = true
    try {
      await roleAPI.deleteRole(roleId)
      roles.value = roles.value.filter((r) => r.id !== roleId)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to delete role',
      }
    } finally {
      loading.value = false
    }
  }

  return {
    roles,
    loading,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole,
  }
})
