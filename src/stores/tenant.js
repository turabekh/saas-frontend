import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { tenantAPI } from 'src/api/tenants'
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
    loading.value = true
    try {
      const data = await tenantAPI.getTenants()
      tenants.value = data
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
      const tokens = await tenantAPI.switchTenant(tenantId)
      authStore.setTokens(tokens)

      // Set current tenant
      const tenant = tenants.value.find((t) => t.id === tenantId)
      currentTenant.value = tenant || null

      // Store in localStorage for persistence
      if (tenant) {
        localStorage.setItem('current_tenant', JSON.stringify(tenant))
      }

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
