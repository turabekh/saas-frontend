import { defineStore } from 'pinia'
import { ref } from 'vue'
import { fileAPI } from 'src/api/files'
import websocketManager from 'src/utils/websocketManager'
import { useTenantStore } from 'stores/tenant'
import { sendNotification } from 'src/utils/notificationHelper'
import { useAuthStore } from 'stores/auth'

export const useFileStore = defineStore('file', () => {
  // State
  const files = ref([])
  const loading = ref(false)
  const uploading = ref(false)
  const uploadProgress = ref(0)
  const authStore = useAuthStore()

  // Actions
  async function uploadFile(file, isPublic = false) {
    uploading.value = true
    uploadProgress.value = 0

    try {
      const fileData = await fileAPI.uploadFile(file, isPublic)
      files.value.unshift(fileData)
      uploadProgress.value = 100

      // Broadcast to WebSocket
      const tenantStore = useTenantStore()

      if (websocketManager.isConnected.value && tenantStore.currentTenant) {
        websocketManager.send(
          'file_uploaded',
          {
            filename: fileData.original_filename,
            file_id: fileData.id,
          },
          `tenant:${tenantStore.currentTenant.id}`,
        )
      }

      // Send notification to current user
      await sendNotification({
        userId: authStore.user?.id,
        type: 'file_uploaded',
        title: 'File Uploaded',
        message: `Successfully uploaded ${fileData.original_filename}`,
        actionUrl: '/files',
        actionLabel: 'View Files',
        priority: 'normal',
      })

      return { success: true, file: fileData }
    } catch (error) {
      console.error('Failed to upload file:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to upload file',
      }
    } finally {
      uploading.value = false
      setTimeout(() => {
        uploadProgress.value = 0
      }, 1000)
    }
  }

  async function fetchFiles(params = {}) {
    loading.value = true
    try {
      const data = await fileAPI.getFiles(params)
      files.value = data
      return { success: true, data }
    } catch (error) {
      console.error('Failed to fetch files:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to fetch files',
      }
    } finally {
      loading.value = false
    }
  }

  async function downloadFile(file) {
    try {
      const response = await fileAPI.downloadFile(file.id)

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', file.original_filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)

      return { success: true }
    } catch (error) {
      console.error('Failed to download file:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to download file',
      }
    }
  }

  async function deleteFile(fileId) {
    loading.value = true
    try {
      await fileAPI.deleteFile(fileId)
      files.value = files.value.filter((f) => f.id !== fileId)
      return { success: true }
    } catch (error) {
      console.error('Failed to delete file:', error)
      return {
        success: false,
        error: error.response?.data?.detail || 'Failed to delete file',
      }
    } finally {
      loading.value = false
    }
  }

  function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  function getFileIcon(mimeType) {
    if (mimeType.startsWith('image/')) return 'image'
    if (mimeType.startsWith('video/')) return 'video_file'
    if (mimeType.startsWith('audio/')) return 'audio_file'
    if (mimeType === 'application/pdf') return 'picture_as_pdf'
    if (mimeType.includes('word') || mimeType.includes('document')) return 'description'
    if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'table_chart'
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'slideshow'
    if (mimeType.includes('zip') || mimeType.includes('compressed')) return 'folder_zip'
    return 'insert_drive_file'
  }

  return {
    files,
    loading,
    uploading,
    uploadProgress,
    uploadFile,
    fetchFiles,
    downloadFile,
    deleteFile,
    formatFileSize,
    getFileIcon,
  }
})
