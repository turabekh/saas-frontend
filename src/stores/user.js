import { defineStore } from 'pinia'
import { ref } from 'vue'
import { userAPI } from 'src/api/users'

export const useUserStore = defineStore('user', () => {
  // State
  const users = ref([])
  const loading = ref(false)

  // Actions
  async function fetchUsers(params = {}) {
    loading.value = true
    try {
      const data = await userAPI.getUsers(params)
      users.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch users:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch users',
      }
    } finally {
      loading.value = false
    }
  }

  async function updateUser(userId, data) {
    loading.value = true
    try {
      const user = await userAPI.updateUser(userId, data)
      const index = users.value.findIndex((u) => u.id === userId)
      if (index !== -1) {
        users.value[index] = user
      }
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to update user',
      }
    } finally {
      loading.value = false
    }
  }

  async function deactivateUser(userId) {
    loading.value = true
    try {
      await userAPI.deactivateUser(userId)
      const user = users.value.find((u) => u.id === userId)
      if (user) {
        user.is_active = false
      }
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to deactivate user',
      }
    } finally {
      loading.value = false
    }
  }

  async function activateUser(userId) {
    loading.value = true
    try {
      await userAPI.activateUser(userId)
      const user = users.value.find((u) => u.id === userId)
      if (user) {
        user.is_active = true
      }
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to activate user',
      }
    } finally {
      loading.value = false
    }
  }

  async function getUserRoles(userId) {
    try {
      const roles = await userAPI.getUserRoles(userId)
      return { success: true, roles }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch user roles',
      }
    }
  }

  async function assignRole(userId, roleId) {
    try {
      await userAPI.assignRole(userId, roleId)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to assign role',
      }
    }
  }

  async function removeRole(userId, roleId) {
    try {
      await userAPI.removeRole(userId, roleId)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to remove role',
      }
    }
  }

  return {
    users,
    loading,
    fetchUsers,
    updateUser,
    deactivateUser,
    activateUser,
    getUserRoles,
    assignRole,
    removeRole,
  }
})
