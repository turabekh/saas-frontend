import { api } from 'boot/axios'

export const fileAPI = {
  // Upload file
  async uploadFile(file, isPublic = false) {
    const formData = new FormData()
    formData.append('file', file)

    const response = await api.post('/files/upload', formData, {
      params: { is_public: isPublic },
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        // Can be used for progress tracking
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        console.log('Upload progress:', percentCompleted)
      },
    })
    return response.data
  },

  // Get all files
  async getFiles(params = {}) {
    const response = await api.get('/files', { params })
    return response.data
  },

  // Get file info
  async getFile(fileId) {
    const response = await api.get(`/files/${fileId}`)
    return response.data
  },

  // Download file
  async downloadFile(fileId) {
    const response = await api.get(`/files/${fileId}/download`, {
      responseType: 'blob',
    })
    return response.data
  },

  // Delete file
  async deleteFile(fileId) {
    await api.delete(`/files/${fileId}`)
  },
}
