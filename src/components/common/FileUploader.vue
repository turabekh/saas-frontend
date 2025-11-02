<template>
  <div>
    <q-uploader
      ref="uploaderRef"
      :factory="uploadFactory"
      @uploaded="handleUploaded"
      @failed="handleFailed"
      accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"
      max-file-size="10485760"
      :multiple="multiple"
      :auto-upload="autoUpload"
      class="full-width"
    >
      <template v-slot:header="scope">
        <div class="row no-wrap items-center q-pa-sm q-gutter-xs">
          <q-btn
            v-if="scope.queuedFiles.length > 0"
            icon="clear_all"
            @click="scope.removeQueuedFiles"
            round
            dense
            flat
          >
            <q-tooltip>Clear All</q-tooltip>
          </q-btn>
          <q-btn
            v-if="scope.uploadedFiles.length > 0"
            icon="done_all"
            @click="scope.removeUploadedFiles"
            round
            dense
            flat
          >
            <q-tooltip>Remove Uploaded Files</q-tooltip>
          </q-btn>
          <q-spinner v-if="scope.isUploading" class="q-uploader__spinner" />
          <div class="col">
            <div class="q-uploader__title">Upload Files</div>
            <div class="q-uploader__subtitle">
              {{ scope.uploadSizeLabel }} / {{ scope.uploadProgressLabel }}
            </div>
          </div>
          <q-btn
            v-if="scope.canAddFiles"
            type="a"
            icon="add_box"
            @click="scope.pickFiles"
            round
            dense
            flat
          >
            <q-uploader-add-trigger />
            <q-tooltip>Pick Files</q-tooltip>
          </q-btn>
          <q-btn v-if="scope.canUpload" icon="cloud_upload" @click="scope.upload" round dense flat>
            <q-tooltip>Upload Files</q-tooltip>
          </q-btn>

          <q-btn v-if="scope.isUploading" icon="clear" @click="scope.abort" round dense flat>
            <q-tooltip>Abort Upload</q-tooltip>
          </q-btn>
        </div>
      </template>

      <template v-slot:list="scope">
        <q-list separator>
          <q-item v-for="file in scope.files" :key="file.name">
            <q-item-section>
              <q-item-label class="full-width ellipsis">
                {{ file.name }}
              </q-item-label>

              <q-item-label caption>
                {{ file.__sizeLabel }} / {{ file.__progressLabel }}
              </q-item-label>
            </q-item-section>

            <q-item-section v-if="file.__img" thumbnail class="gt-xs">
              <img :src="file.__img.src" />
            </q-item-section>

            <q-item-section top side>
              <q-btn
                class="gt-xs"
                size="12px"
                flat
                dense
                round
                icon="delete"
                @click="scope.removeFile(file)"
              />
            </q-item-section>
          </q-item>
        </q-list>
      </template>
    </q-uploader>

    <div v-if="isPublic !== undefined" class="q-mt-md">
      <q-checkbox v-model="publicFile" label="Make file public" dense />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useFileStore } from 'stores/file'

const props = defineProps({
  multiple: {
    type: Boolean,
    default: false,
  },
  autoUpload: {
    type: Boolean,
    default: true,
  },
  isPublic: {
    type: Boolean,
    default: undefined,
  },
})

const emit = defineEmits(['uploaded', 'failed'])

const fileStore = useFileStore()
const uploaderRef = ref(null)
const publicFile = ref(props.isPublic || false)

async function uploadFactory(files) {
  const uploadPromises = files.map(async (file) => {
    const result = await fileStore.uploadFile(file, publicFile.value)
    return result
  })

  const results = await Promise.all(uploadPromises)
  return results
}

function handleUploaded(info) {
  emit('uploaded', info)
}

function handleFailed(info) {
  emit('failed', info)
}
</script>
