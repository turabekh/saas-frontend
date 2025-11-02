import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { tenantAPI } from 'src/api/tenants'
import { authAPI } from 'src/api/auth'
import { useAuthStore } from './auth'

export const useTenantStore = defineStore('tenant', () => {
  // State
  const currentTenant = ref(null)
  const tenants = ref([])
  const loading = ref(false)

  // Getters
  const hasTenant = computed(() => !!currentTenant.value)
  const tenantName = computed(() => currentTenant.value?.name || 'No Tenant')
  const tenantsCount = computed(() => tenants.value.length)

  // Actions
  async function fetchTenants() {
    const authStore = useAuthStore()
    loading.value = true

    try {
      let data
      if (authStore.isSuperAdmin) {
        // Superadmin can see all tenants
        data = await tenantAPI.getAllTenants()
      } else {
        // Regular users see only their tenants
        data = await tenantAPI.getMyTenants()
      }

      tenants.value = data

      // Auto-select first tenant if none selected and tenants exist
      if (!currentTenant.value && data.length > 0) {
        await switchTenant(data[0].id)
      }

      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch tenants:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch tenants',
      }
    } finally {
      loading.value = false
    }
  }

  async function createTenant(data) {
    loading.value = true
    try {
      const tenant = await tenantAPI.createTenant(data)
      tenants.value.push(tenant)
      return { success: true, tenant }
    } catch (error) {
      console.error('Failed to create tenant:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to create tenant',
      }
    } finally {
      loading.value = false
    }
  }

  async function switchTenant(tenantId) {
    const authStore = useAuthStore()
    loading.value = true

    try {
      const tokens = await authAPI.switchTenant(tenantId)
      authStore.setTokens(tokens)

      // Set current tenant
      let tenant = tenants.value.find((t) => t.id === tenantId)

      if (!tenant) {
        // Fetch tenant details if not in list
        tenant = await tenantAPI.getTenant(tenantId)
      }

      currentTenant.value = tenant

      // Store in localStorage for persistence
      localStorage.setItem('current_tenant', JSON.stringify(tenant))

      return { success: true }
    } catch (error) {
      console.error('Failed to switch tenant:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to switch tenant',
      }
    } finally {
      loading.value = false
    }
  }

  async function updateTenant(tenantId, data) {
    loading.value = true
    try {
      const tenant = await tenantAPI.updateTenant(tenantId, data)

      const index = tenants.value.findIndex((t) => t.id === tenantId)
      if (index !== -1) {
        tenants.value[index] = tenant
      }

      if (currentTenant.value?.id === tenantId) {
        currentTenant.value = tenant
        localStorage.setItem('current_tenant', JSON.stringify(tenant))
      }

      return { success: true }
    } catch (error) {
      console.error('Failed to update tenant:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to update tenant',
      }
    } finally {
      loading.value = false
    }
  }

  async function deleteTenant(tenantId) {
    loading.value = true
    try {
      await tenantAPI.deleteTenant(tenantId)
      tenants.value = tenants.value.filter((t) => t.id !== tenantId)

      if (currentTenant.value?.id === tenantId) {
        currentTenant.value = null
        localStorage.removeItem('current_tenant')
      }

      return { success: true }
    } catch (error) {
      console.error('Failed to delete tenant:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to delete tenant',
      }
    } finally {
      loading.value = false
    }
  }

  function clearTenant() {
    currentTenant.value = null
    tenants.value = []
    localStorage.removeItem('current_tenant')
  }

  // Initialize from localStorage
  function initializeTenant() {
    const stored = localStorage.getItem('current_tenant')
    if (stored) {
      try {
        currentTenant.value = JSON.parse(stored)
      } catch (e) {
        console.error('Failed to parse stored tenant:', e)
        localStorage.removeItem('current_tenant')
      }
    }
  }

  // Initialize on store creation
  initializeTenant()

  return {
    // State
    currentTenant,
    tenants,
    loading,
    // Getters
    hasTenant,
    tenantName,
    tenantsCount,
    // Actions
    fetchTenants,
    createTenant,
    switchTenant,
    updateTenant,
    deleteTenant,
    clearTenant,
    initializeTenant,
  }
})
