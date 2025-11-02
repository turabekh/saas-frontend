<template>
  <q-page class="q-pa-md">
    <div class="row items-center justify-between q-mb-md">
      <div class="text-h4">Files</div>
      <q-btn
        color="primary"
        label="Upload File"
        icon="cloud_upload"
        @click="showUploadDialog = true"
      />
    </div>

    <q-card>
      <q-card-section>
        <q-input v-model="search" placeholder="Search files..." outlined dense clearable>
          <template v-slot:prepend>
            <q-icon name="search" />
          </template>
        </q-input>
      </q-card-section>

      <q-separator />

      <q-card-section v-if="fileStore.loading" class="text-center">
        <q-spinner color="primary" size="50px" />
      </q-card-section>

      <div v-else-if="filteredFiles.length > 0" class="row q-pa-md q-col-gutter-md">
        <div v-for="file in filteredFiles" :key="file.id" class="col-12 col-sm-6 col-md-4 col-lg-3">
          <q-card class="file-card">
            <q-card-section class="text-center q-pa-lg">
              <q-icon
                :name="fileStore.getFileIcon(file.mime_type)"
                size="64px"
                :color="getFileColor(file.mime_type)"
              />
            </q-card-section>

            <q-card-section>
              <div class="text-subtitle2 ellipsis" :title="file.original_filename">
                {{ file.original_filename }}
              </div>
              <div class="text-caption text-grey-7">
                {{ fileStore.formatFileSize(file.file_size) }}
              </div>
              <div class="text-caption text-grey-7">
                {{ formatDate(file.created_at) }}
              </div>
            </q-card-section>

            <q-separator />

            <q-card-actions align="center">
              <q-btn flat dense icon="download" color="primary" @click="handleDownload(file)">
                <q-tooltip>Download</q-tooltip>
              </q-btn>

              <q-btn flat dense icon="info" color="info" @click="handleViewDetails(file)">
                <q-tooltip>Details</q-tooltip>
              </q-btn>

              <q-btn flat dense icon="delete" color="negative" @click="handleDelete(file)">
                <q-tooltip>Delete</q-tooltip>
              </q-btn>
            </q-card-actions>
          </q-card>
        </div>
      </div>

      <q-card-section v-else>
        <q-banner class="bg-grey-2">
          <template v-slot:avatar>
            <q-icon name="cloud_upload" color="primary" />
          </template>
          No files found. Upload your first file!
        </q-banner>
      </q-card-section>
    </q-card>

    <!-- Upload Dialog -->
    <q-dialog v-model="showUploadDialog">
      <q-card style="min-width: 500px">
        <q-card-section>
          <div class="text-h6">Upload Files</div>
        </q-card-section>

        <q-card-section>
          <file-uploader
            :multiple="true"
            :auto-upload="true"
            :is-public="false"
            @uploaded="handleUploaded"
            @failed="handleUploadFailed"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Close" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- File Details Dialog -->
    <q-dialog v-model="showDetailsDialog">
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">File Details</div>
        </q-card-section>

        <q-separator />

        <q-card-section v-if="selectedFile">
          <q-list>
            <q-item>
              <q-item-section>
                <q-item-label caption>Filename</q-item-label>
                <q-item-label>{{ selectedFile.original_filename }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label caption>Size</q-item-label>
                <q-item-label>{{ fileStore.formatFileSize(selectedFile.file_size) }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label caption>Type</q-item-label>
                <q-item-label>{{ selectedFile.mime_type }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label caption>Uploaded</q-item-label>
                <q-item-label>{{ formatDate(selectedFile.created_at) }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label caption>Public</q-item-label>
                <q-item-label>
                  <q-chip
                    :color="selectedFile.is_public ? 'positive' : 'grey'"
                    text-color="white"
                    dense
                  >
                    {{ selectedFile.is_public ? 'Yes' : 'No' }}
                  </q-chip>
                </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Close" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar, date } from 'quasar'
import { useFileStore } from 'stores/file'
import { useTenantStore } from 'stores/tenant'
import FileUploader from 'components/common/FileUploader.vue'

const $q = useQuasar()
const fileStore = useFileStore()
const tenantStore = useTenantStore()

const search = ref('')
const showUploadDialog = ref(false)
const showDetailsDialog = ref(false)
const selectedFile = ref(null)

const filteredFiles = computed(() => {
  if (!search.value) return fileStore.files

  const searchLower = search.value.toLowerCase()
  return fileStore.files.filter((file) =>
    file.original_filename.toLowerCase().includes(searchLower),
  )
})

onMounted(async () => {
  if (!tenantStore.hasTenant) {
    $q.notify({
      type: 'warning',
      message: 'Please select a tenant first',
    })
    return
  }

  await fileStore.fetchFiles()
})

function formatDate(dateString) {
  return date.formatDate(dateString, 'MMM DD, YYYY HH:mm')
}

function getFileColor(mimeType) {
  if (mimeType.startsWith('image/')) return 'purple'
  if (mimeType.startsWith('video/')) return 'pink'
  if (mimeType.startsWith('audio/')) return 'orange'
  if (mimeType === 'application/pdf') return 'red'
  if (mimeType.includes('word') || mimeType.includes('document')) return 'blue'
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'green'
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'orange'
  return 'grey'
}

async function handleDownload(file) {
  const result = await fileStore.downloadFile(file)

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'File downloaded successfully',
    })
  } else {
    $q.notify({
      type: 'negative',
      message: result.error,
    })
  }
}

function handleViewDetails(file) {
  selectedFile.value = file
  showDetailsDialog.value = true
}

function handleDelete(file) {
  $q.dialog({
    title: 'Delete File',
    message: `Are you sure you want to delete "${file.original_filename}"?`,
    cancel: true,
    ok: {
      label: 'Delete',
      color: 'negative',
    },
  }).onOk(async () => {
    const result = await fileStore.deleteFile(file.id)

    if (result.success) {
      $q.notify({
        type: 'positive',
        message: 'File deleted successfully',
      })
    } else {
      $q.notify({
        type: 'negative',
        message: result.error,
      })
    }
  })
}

function handleUploaded() {
  $q.notify({
    type: 'positive',
    message: 'File uploaded successfully',
  })
  fileStore.fetchFiles()
}

function handleUploadFailed(info) {
  $q.notify({
    type: 'negative',
    message: info.xhr?.response?.detail || 'File upload failed',
  })
}
</script>

<style scoped>
.file-card {
  height: 100%;
  transition: transform 0.2s;
}

.file-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>
