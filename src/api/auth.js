import { api } from 'boot/axios'

export const authAPI = {
  async login(credentials) {
    const response = await api.post('/auth/login', credentials)
    return response.data
  },

  async register(data) {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  async getMe() {
    const response = await api.get('/auth/me')
    return response.data
  },

  async getMyTenants() {
    const response = await api.get('/auth/my-tenants')
    return response.data
  },

  async switchTenant(tenantId) {
    const response = await api.post('/auth/switch-tenant', {
      tenant_id: tenantId,
    })
    return response.data
  },

  async changePassword(currentPassword, newPassword) {
    const response = await api.post('/auth/password-change', {
      current_password: currentPassword,
      new_password: newPassword,
    })
    return response.data
  },

  async requestPasswordReset(email) {
    const response = await api.post('/auth/password-reset-request', { email })
    return response.data
  },

  async updateEmail(newEmail, password) {
    const response = await api.put('/auth/email', {
      new_email: newEmail,
      password: password,
    })
    return response.data
  },

  async updateUsername(newUsername) {
    const response = await api.put('/auth/username', {
      new_username: newUsername,
    })
    return response.data
  },
}
