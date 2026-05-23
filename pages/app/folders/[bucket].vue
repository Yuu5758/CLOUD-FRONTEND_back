<template>
  <div class="bucket-details">
    <!-- Full screen Drag & Drop Global Overlay -->
    <div v-if="isDragging" class="drag-drop-global-overlay">
      <div class="drag-drop-message">
        <el-icon class="upload-icon"><Upload /></el-icon>
        <h3>Drop your file here to upload to {{ route.params.bucket }}</h3>
        <p>Files will be securely streamed to local storage</p>
      </div>
    </div>

    <div class="page-header">
      <div class="breadcrumb" style="display: flex; align-items: center; gap: 4px;">
        <el-button 
          link 
          :icon="Back" 
          @click="goBackOrHome" 
          class="back-btn"
        > 
          Back
        </el-button>
        <span class="separator">/</span>
        <el-button link @click="navigateToPrefix('')" style="font-weight: 600; font-size: 18px; padding: 0; color: var(--el-text-color-primary);">{{ route.params.bucket }}</el-button>
        <template v-for="(part, index) in breadcrumbs" :key="index">
          <span class="separator">/</span>
          <el-button link @click="navigateToPrefix(part.path)" style="font-size: 18px; padding: 0; color: var(--el-text-color-primary);">{{ part.name }}</el-button>
        </template>
        <el-tag v-if="!isOwner" :type="isPublicFolder ? 'success' : 'info'" size="small" class="visibility-tag" style="margin-left: 8px;">
          {{ isPublicFolder ? 'Public' : 'Private' }}
        </el-tag>
      </div>
      <div class="actions">
        <!-- Skeleton while checking folder type/ownership -->
        <template v-if="checkingFolder">
          <div class="visibility-toggle" style="display: flex; align-items: center; gap: 8px;">
            <el-skeleton animated style="display: flex; align-items: center; gap: 8px; width: auto;">
              <template #template>
                <el-skeleton-item variant="text" style="width: 50px; height: 13px;" />
                <el-skeleton-item variant="text" style="width: 40px; height: 20px; border-radius: 10px;" />
                <el-skeleton-item variant="circle" style="width: 16px; height: 16px;" />
              </template>
            </el-skeleton>
          </div>
          <div class="visibility-toggle" style="margin-left: 16px; display: flex; align-items: center; gap: 8px;">
            <el-skeleton animated style="display: flex; align-items: center; gap: 8px; width: auto;">
              <template #template>
                <el-skeleton-item variant="text" style="width: 60px; height: 13px;" />
                <el-skeleton-item variant="text" style="width: 40px; height: 20px; border-radius: 10px;" />
                <el-skeleton-item variant="circle" style="width: 16px; height: 16px;" />
              </template>
            </el-skeleton>
          </div>
        </template>

        <template v-else-if="isOwner">
          <!-- Public/Private toggle for owner -->
          <div class="visibility-toggle" style="display: flex; align-items: center; gap: 8px;">
            <span class="visibility-label">Visibility:</span>
            <el-switch
              v-model="isPublicFolder"
              active-text="Public"
              inactive-text="Private"
              inline-prompt
              :active-icon="Unlock"
              :inactive-icon="Lock"
              style="--el-switch-on-color: #10b981; --el-switch-off-color: #6b7280"
              @change="toggleVisibility"
            />

            <!-- Interactive Help Bubble for Visibility -->
            <el-popover
              placement="bottom"
              title="Panduan Folder Visibility"
              :width="300"
              trigger="click"
              popper-style="box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border-radius: 12px; padding: 16px; border: 1px solid #e5e7eb;"
            >
              <template #reference>
                <el-icon class="help-bubble-trigger" style="cursor: pointer; color: #10b981; font-size: 16px; transition: color 0.2s;" title="Klik untuk bantuan"><QuestionFilled /></el-icon>
              </template>
              <div class="help-bubble-content" style="font-family: inherit; font-size: 13px; line-height: 1.6; color: #4b5563;">
                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px; font-weight: 600; color: #1f2937;">
                  <el-icon style="color: #10b981; font-size: 18px;"><InfoFilled /></el-icon>
                  <span>Pengaturan Akses Folder</span>
                </div>
                <p style="margin: 0 0 12px 0; font-size: 12px; color: #6b7280;">Menentukan siapa saja yang dapat melihat dan mengunduh berkas di dalam folder ini.</p>
                
                <div style="background: #f0fdf4; padding: 10px; border-radius: 8px; margin-bottom: 10px; border: 1px solid #dcfce7; display: flex; gap: 8px; align-items: flex-start;">
                  <el-icon style="color: #166534; font-size: 18px; margin-top: 2px;"><Unlock /></el-icon>
                  <div>
                    <strong style="color: #166534; display: block; margin-bottom: 2px;">Public (Terbuka)</strong>
                    Dapat diakses langsung oleh publik menggunakan tautan eksternal tanpa memerlukan otentikasi kunci rahasia.
                  </div>
                </div>
                
                <div style="background: #f9fafb; padding: 10px; border-radius: 8px; border: 1px solid #e5e7eb; display: flex; gap: 8px; align-items: flex-start;">
                  <el-icon style="color: #4b5563; font-size: 18px; margin-top: 2px;"><Lock /></el-icon>
                  <div>
                    <strong style="color: #1f2937; display: block; margin-bottom: 2px;">Private (Tertutup)</strong>
                    Hanya pemilik resmi dan akses terverifikasi (Bina ID & Secret) yang berhak melihat dan mengunduh berkas.
                  </div>
                </div>
              </div>
            </el-popover>
          </div>

          <!-- Versioning toggle for owner -->
          <div class="visibility-toggle" style="margin-left: 16px; display: flex; align-items: center; gap: 8px;">
            <span class="visibility-label">Versioning:</span>
            <el-switch
              v-model="isVersioningEnabled"
              active-text="ON"
              inactive-text="OFF"
              inline-prompt
              style="--el-switch-on-color: #3b82f6; --el-switch-off-color: #6b7280"
              @change="toggleVersioning"
            />

            <!-- Interactive Help Bubble for Versioning -->
            <el-popover
              placement="bottom"
              title="Panduan Bucket Versioning"
              :width="300"
              trigger="click"
              popper-style="box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border-radius: 12px; padding: 16px; border: 1px solid #e5e7eb;"
            >
              <template #reference>
                <el-icon class="help-bubble-trigger" style="cursor: pointer; color: #3b82f6; font-size: 16px; transition: color 0.2s;" title="Klik untuk bantuan"><QuestionFilled /></el-icon>
              </template>
              <div class="help-bubble-content" style="font-family: inherit; font-size: 13px; line-height: 1.6; color: #4b5563;">
                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px; font-weight: 600; color: #1f2937;">
                  <el-icon style="color: #3b82f6; font-size: 18px;"><InfoFilled /></el-icon>
                  <span>Pencatatan Versi Berkas</span>
                </div>
                <p style="margin: 0 0 12px 0; font-size: 12px; color: #6b7280;">Mengamankan berkas dari terhapus atau tertimpa secara tidak sengaja dengan melacak sejarah berkas.</p>
                
                <div style="background: #fef2f2; padding: 10px; border-radius: 8px; margin-bottom: 10px; border: 1px solid #fee2e2; display: flex; gap: 8px; align-items: flex-start;">
                  <el-icon style="color: #991b1b; font-size: 18px; margin-top: 2px;"><CircleCloseFilled /></el-icon>
                  <div>
                    <strong style="color: #991b1b; display: block; margin-bottom: 2px;">Non-Aktif (Default)</strong>
                    Mengunggah berkas baru dengan nama yang sama langsung menimpa berkas lama secara permanen.
                  </div>
                </div>
                
                <div style="background: #eff6ff; padding: 10px; border-radius: 8px; border: 1px solid #dbeafe; display: flex; gap: 8px; align-items: flex-start;">
                  <el-icon style="color: #1e40af; font-size: 18px; margin-top: 2px;"><CircleCheckFilled /></el-icon>
                  <div>
                    <strong style="color: #1e40af; display: block; margin-bottom: 2px;">Aktif (Rekomendasi)</strong>
                    Setiap unggahan berkas baru dengan nama sama disimpan sebagai versi terbaru. Berkas lama tetap tersimpan dalam riwayat.
                  </div>
                </div>
              </div>
            </el-popover>
          </div>
        </template>

        <el-button :icon="FolderAdd" @click="createFolderDialog = true">New Folder</el-button>
        <el-upload
          class="upload-btn"
          action="#"
          :show-file-list="false"
          :http-request="handleUpload"
        >
          <el-button type="primary" :icon="Upload">Upload File</el-button>
        </el-upload>
      </div>
    </div>

    <el-card shadow="never" class="files-card">

      <!-- Toolbar (Search and Version History) -->
      <div class="toolbar-row" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; gap: 16px;">
        <el-input
          v-model="searchQuery"
          placeholder="Search files by name..."
          :prefix-icon="Search"
          clearable
          style="width: 320px;"
          @input="handleSearchInput"
          @clear="handleSearchClear"
        />
        <div v-if="isVersioningEnabled || showAllVersions" class="version-toggle-bar" style="display: flex; align-items: center;">
          <el-switch
            v-model="showAllVersions"
            active-text="Show Version History"
            inactive-text="Show Current Only"
            style="--el-switch-on-color: #3b82f6;"
            @change="handleVersionChange"
          />
        </div>
      </div>

      <!-- Skeleton loader during files fetching -->
      <div v-if="loading">
        <el-skeleton animated>
          <template #template>
            <!-- Top Toolbar Skeleton -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; gap: 16px;">
              <el-skeleton-item variant="rect" style="width: 320px; height: 32px; border-radius: 6px;" />
              <div v-if="isVersioningEnabled || showAllVersions" style="display: flex; align-items: center; gap: 8px;">
                <el-skeleton-item variant="text" style="width: 120px; height: 16px;" />
                <el-skeleton-item variant="rect" style="width: 40px; height: 20px; border-radius: 10px;" />
              </div>
            </div>

            <!-- Table Rows Skeleton -->
            <el-table :data="[{}, {}, {}, {}, {}]" style="width: 100%" class="skeleton-table">
              <el-table-column label="Name" min-width="300">
                <template #default>
                  <div class="file-cell" style="cursor: default; display: flex; align-items: center; gap: 16px;">
                    <el-skeleton-item variant="circle" style="width: 28px; height: 28px; flex-shrink: 0;" />
                    <el-skeleton-item variant="text" style="width: 50%; height: 16px;" />
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="Size" width="120">
                <template #default>
                  <el-skeleton-item variant="text" style="width: 50%; height: 14px;" />
                </template>
              </el-table-column>
              <el-table-column label="Last Modified" width="180">
                <template #default>
                  <el-skeleton-item variant="text" style="width: 70%; height: 14px;" />
                </template>
              </el-table-column>
              <el-table-column width="160" align="right">
                <template #default>
                  <div style="display: flex; justify-content: flex-end; gap: 12px;">
                    <el-skeleton-item variant="circle" style="width: 20px; height: 20px;" />
                    <el-skeleton-item variant="circle" style="width: 20px; height: 20px;" />
                    <el-skeleton-item variant="circle" style="width: 20px; height: 20px;" />
                  </div>
                </template>
              </el-table-column>
            </el-table>

            <!-- Bottom Pagination Skeleton -->
            <div style="display: flex; align-items: center; gap: 12px; margin-top: 20px;">
              <el-skeleton-item variant="rect" style="width: 110px; height: 32px; border-radius: 6px;" />
              <div style="display: flex; gap: 6px;">
                <el-skeleton-item variant="rect" style="width: 32px; height: 32px; border-radius: 4px;" />
                <el-skeleton-item variant="rect" style="width: 32px; height: 32px; border-radius: 4px;" />
                <el-skeleton-item variant="rect" style="width: 32px; height: 32px; border-radius: 4px;" />
              </div>
            </div>
          </template>
        </el-skeleton>
      </div>

      <div v-else-if="files.length > 0">
        <el-table :data="files" style="width: 100%">
          <el-table-column label="Name" min-width="300">
            <template #default="scope">
              <div class="file-cell" @click="handleFileClick(scope.row)">
                <el-image 
                  v-if="isImage(scope.row.name)" 
                  :src="getFileUrl(scope.row.name, scope.row.version_id)" 
                  class="file-icon image-preview"
                  fit="cover"
                />
                <el-icon v-else-if="scope.row.is_dir" class="file-icon folder-icon"><Folder /></el-icon>
                <el-icon v-else class="file-icon document-icon"><Document /></el-icon>
                <span>{{ getDisplayFilename(scope.row.name) }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="size" label="Size" width="120" />
          <el-table-column v-if="showAllVersions" label="Version ID" width="160">
            <template #default="scope">
              <el-tag :type="scope.row.version_id === 'null' ? 'info' : 'warning'" size="small">
                {{ scope.row.version_id === 'null' ? 'Legacy/Null' : scope.row.version_id }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column v-if="showAllVersions" label="Status" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.is_latest ? 'success' : 'info'" size="small" effect="dark">
                {{ scope.row.is_latest ? 'Latest' : 'History' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="modified" label="Last Modified" width="180" />
          <el-table-column width="160" align="right">
            <template #default="scope">
              <template v-if="!scope.row.is_dir">
                <!-- Copy Link Button -->
                <el-button type="primary" link @click.stop="handleCopyLink(scope.row)" title="Copy Link">
                  <el-icon><Link /></el-icon>
                </el-button>
                <!-- Download Button -->
                <el-button type="success" link @click.stop="handleDownloadFile(scope.row)" title="Download">
                  <el-icon><Download /></el-icon>
                </el-button>
                <!-- Delete Button -->
                <el-button type="danger" link @click.stop="handleDelete(scope.row)" title="Delete">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </div>
      
      <el-empty 
        v-else-if="!loading" 
        description="This bucket is empty. Upload your first file to get started!"
      />

      <!-- Pagination controls -->
      <div v-if="files.length > 0" class="pagination-container" style="display: flex; align-items: center; gap: 12px; margin-top: 20px;">
        <el-select v-model="pageSize" style="width: 110px;" @change="handleSizeChange">
          <el-option label="10 Rows" :value="10" />
          <el-option label="20 Rows" :value="20" />
          <el-option label="50 Rows" :value="50" />
        </el-select>
        
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          layout="prev, pager, next"
          :total="totalFiles"
          @current-change="handlePageChange"
          background
        />
      </div>
    </el-card>

    <!-- Create Folder Dialog -->
    <el-dialog v-model="createFolderDialog" title="Create Folder" width="400px">
      <el-input v-model="newFolderName" placeholder="Folder name" />
      <template #footer>
        <el-button @click="createFolderDialog = false">Cancel</el-button>
        <el-button type="primary" @click="handleCreateFolder">Create</el-button>
      </template>
    </el-dialog>

    <!-- Upload Progress Dialog -->
    <el-dialog v-model="uploading" title="Streaming File..." width="360px" :close-on-click-modal="false" :close-on-press-escape="false" :show-close="false">
      <div style="text-align: center; padding: 10px 0;">
        <el-progress type="circle" :percentage="uploadProgress" />
        <p style="margin-top: 15px; font-weight: 500; color: #606266;">Streaming file data securely...</p>
      </div>
    </el-dialog>

    <!-- Rename & Confirmation Dialog -->
    <el-dialog 
      v-model="confirmUploadDialog" 
      title="Confirm File Upload" 
      width="440px" 
      :close-on-click-modal="false"
      destroy-on-close
    >
      <div class="confirm-dialog-content">
        <div class="file-info-preview">
          <el-icon class="file-icon-large"><Document /></el-icon>
          <div class="file-details">
            <span class="original-label">Original name:</span>
            <span class="original-name">{{ originalFileName }}</span>
            <span class="file-size">{{ formatBytes(originalFileSize) }}</span>
          </div>
        </div>
        
        <div class="rename-section">
          <label class="input-label">Rename File (Optional):</label>
          <div class="rename-input-wrapper">
            <el-input 
              v-model="customFileName" 
              placeholder="Enter new file name"
              class="rename-input"
            >
              <template #append>{{ fileExtension }}</template>
            </el-input>
          </div>
          <span class="extension-note">Extension {{ fileExtension }} will be auto-appended.</span>
        </div>
      </div>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="confirmUploadDialog = false">Cancel</el-button>
          <el-button type="primary" @click="proceedWithUpload" :icon="Upload">Upload Stream</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Back, FolderAdd, Upload, Folder, Document, Delete, Lock, Unlock, Download, Link, QuestionFilled, InfoFilled, CircleCheckFilled, CircleCloseFilled, Search } from '@element-plus/icons-vue'
import { useState } from '#app'

definePageMeta({ layout: 'app' })

const route = useRoute()
const router = useRouter()
const files = ref([])
const loading = ref(true)
const checkingFolder = ref(true)
const createFolderDialog = ref(false)
const newFolderName = ref('')
const uploadProgress = ref(0)
const uploading = ref(false)

const isOwner = ref(false)
const isPublicFolder = ref(false)
const isSharedFolder = ref(false)
const isVersioningEnabled = ref(false)
const showAllVersions = ref(false)

const isDragging = ref(false)

// Rename & Confirmation dialog state variables
const confirmUploadDialog = ref(false)
const originalFileName = ref('')
const originalFileSize = ref(0)
const customFileName = ref('')
const fileExtension = ref('')
const fileToUpload = ref(null)

const ownerName = ref('')
const binaId = useState('binaId')
const secretAccess = useState('secretAccess')

// Search & Pagination states
const searchQuery = ref('')
const currentPage = ref(1)
const totalPages = ref(1)
const totalFiles = ref(0)
const pageSize = ref(10)

// Virtual directories prefix state
const currentPrefix = ref('')

const breadcrumbs = computed(() => {
  if (!currentPrefix.value) return []
  const parts = currentPrefix.value.split('/').filter(p => p !== '')
  const list = []
  let accum = ''
  for (const part of parts) {
    accum += part + '/'
    list.push({
      name: part,
      path: accum
    })
  }
  return list
})

const getDisplayFilename = (name) => {
  if (!name) return ''
  const cleanName = name.endsWith('/') ? name.slice(0, -1) : name
  const idx = cleanName.lastIndexOf('/')
  return idx !== -1 ? cleanName.substring(idx + 1) : cleanName
}

const navigateToPrefix = (prefix) => {
  currentPrefix.value = prefix
  currentPage.value = 1
  fetchFiles()
}

const goBackOrHome = () => {
  if (!currentPrefix.value) {
    router.push(isSharedFolder.value ? '/app/folders/sharing' : '/app/folders')
  } else {
    const parts = currentPrefix.value.split('/').filter(p => p !== '')
    if (parts.length <= 1) {
      navigateToPrefix('')
    } else {
      parts.pop()
      navigateToPrefix(parts.join('/') + '/')
    }
  }
}

const getHeaders = () => {
  return {
    'x-bina-id': binaId.value || '',
    'x-secret-access': secretAccess.value || ''
  }
}

// Generate URL for images with authentication params (if needed) or rely on proxy headers
const getFileUrl = (fileName, versionId = null) => {
  const ownerPrefix = binaId.value ? `${binaId.value}/` : ''
  const baseUrl = `/api/cloud/objects/${ownerPrefix}${route.params.bucket}/${fileName}`
  const params = new URLSearchParams()
  if (binaId.value) params.append('bina_id', binaId.value)
  if (secretAccess.value) params.append('secret_access', secretAccess.value)
  if (versionId && versionId !== 'null') params.append('version_id', versionId)
  
  const queryString = params.toString()
  return queryString ? `${baseUrl}?${queryString}` : baseUrl
}

// Generate fully authorized URL with credentials as query parameters for direct download or copying link
const getAuthorizedFileUrl = (fileName, versionId = null) => {
  const ownerPrefix = binaId.value ? `${binaId.value}/` : ''
  const baseUrl = window.location.origin + `/api/cloud/objects/${ownerPrefix}${route.params.bucket}/${fileName}`
  if (isPublicFolder.value) {
    const params = new URLSearchParams()
    if (versionId && versionId !== 'null') {
      params.append('version_id', versionId)
    }
    const qString = params.toString()
    return qString ? `${baseUrl}?${qString}` : baseUrl
  }
  const params = new URLSearchParams()
  if (binaId.value) params.append('bina_id', binaId.value)
  if (secretAccess.value) params.append('secret_access', secretAccess.value)
  if (versionId && versionId !== 'null') params.append('version_id', versionId)
  
  const queryString = params.toString()
  return queryString ? `${baseUrl}?${queryString}` : baseUrl
}

const handleDownloadFile = (row) => {
  const url = getAuthorizedFileUrl(row.name, row.version_id)
  const link = document.createElement('a')
  link.href = url
  link.download = getDisplayFilename(row.name)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const handleCopyLink = (row) => {
  const url = getAuthorizedFileUrl(row.name, row.version_id)
  navigator.clipboard.writeText(url)
    .then(() => {
      ElMessage.success('Link copied to clipboard!')
    })
    .catch((err) => {
      console.error('Failed to copy link', err)
      ElMessage.error('Failed to copy link')
    })
}

const isImage = (fileName) => {
  if (!fileName) return false
  const ext = fileName.split('.').pop().toLowerCase()
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)
}

const fetchFiles = async () => {
  if (!binaId.value) {
    await checkFolderType()
  }
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (showAllVersions.value) {
      params.append('versions', 'true')
    }
    if (searchQuery.value.trim()) {
      params.append('search', searchQuery.value.trim())
    }
    if (currentPrefix.value) {
      params.append('prefix', currentPrefix.value)
    }
    params.append('page', currentPage.value.toString())
    params.append('limit', pageSize.value.toString())

    const queryString = params.toString()
    const endpoint = `/api/cloud/list/${binaId.value}/${route.params.bucket}` + (queryString ? `?${queryString}` : '')

    const res = await $fetch(endpoint, { headers: getHeaders() })
    files.value = res.files || []
    isVersioningEnabled.value = res.versioning_enabled || false
    totalFiles.value = res.total_files || 0
    totalPages.value = res.total_pages || 1
    currentPage.value = res.current_page || 1
  } catch (err) {
    console.error("Backend endpoint /api/cloud/list failed:", err)
    files.value = []
    ElMessage.error('Failed to load bucket files')
  } finally {
    loading.value = false
  }
}

let searchTimeout = null
const handleSearchInput = () => {
  currentPage.value = 1
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    fetchFiles()
  }, 300)
}

const handleSearchClear = () => {
  searchQuery.value = ''
  currentPage.value = 1
  fetchFiles()
}

const handleVersionChange = () => {
  currentPage.value = 1
  fetchFiles()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
  fetchFiles()
}

const handlePageChange = (val) => {
  currentPage.value = val
  fetchFiles()
}

const handleUpload = ({ file }) => {
  triggerUploadConfirmation(file)
}

const triggerUploadConfirmation = (file) => {
  fileToUpload.value = file
  originalFileSize.value = file.size
  
  // Extract name and extension
  const lastDotIndex = file.name.lastIndexOf('.')
  if (lastDotIndex !== -1) {
    originalFileName.value = file.name
    customFileName.value = file.name.substring(0, lastDotIndex)
    fileExtension.value = file.name.substring(lastDotIndex) // e.g. ".exe"
  } else {
    originalFileName.value = file.name
    customFileName.value = file.name
    fileExtension.value = ''
  }
  
  confirmUploadDialog.value = true
}

const proceedWithUpload = () => {
  if (!customFileName.value.trim()) {
    ElMessage.warning('Please enter a valid file name')
    return
  }
  
  confirmUploadDialog.value = false
  
  // Create a new File object with the updated name, prepending currentPrefix
  const finalName = currentPrefix.value + customFileName.value.trim() + fileExtension.value
  const renamedFile = new File([fileToUpload.value], finalName, {
    type: fileToUpload.value.type,
    lastModified: fileToUpload.value.lastModified
  })
  
  performStreamUpload(renamedFile)
}

const performStreamUpload = (file) => {
  uploading.value = true
  uploadProgress.value = 0

  const xhr = new XMLHttpRequest()
  const ownerPrefix = ownerName.value ? `${ownerName.value}/` : ''
  
  let baseApiUrl = ''
  if (process.client && window.location.port === '3000') {
    baseApiUrl = 'http://localhost:2001'
  }
  const targetUrl = `${baseApiUrl}/api/cloud/objects/${ownerPrefix}${route.params.bucket}/${file.name}?is_shared=${isSharedFolder.value ? 'true' : 'false'}`

  // Track upload progress in real-time (1%, 2% ... 100%)
  xhr.upload.addEventListener('progress', (event) => {
    if (event.lengthComputable) {
      uploadProgress.value = Math.round((event.loaded / event.total) * 100)
    }
  })

  // Handle successful completion
  xhr.addEventListener('load', () => {
    if (xhr.status >= 200 && xhr.status < 300) {
      uploading.value = false
      console.log('Upload response from backend:', xhr.responseText)
      ElMessage.success('File uploaded successfully!')
      fetchFiles()
    } else {
      console.error('Upload failed with status:', xhr.status, xhr.responseText)
      ElMessage.error('Upload failed. Server rejected the file.')
      uploading.value = false
    }
  })

  // Handle network errors
  xhr.addEventListener('error', () => {
    ElMessage.error('Upload failed. Connection interrupted.')
    uploading.value = false
  })

  // Open using POST & set credentials headers
  xhr.open('POST', targetUrl)
  const headers = getHeaders()
  Object.keys(headers).forEach(key => {
    xhr.setRequestHeader(key, headers[key])
  })
  
  // 🚀 Explicitly tell the server this is raw binary octet-stream
  xhr.setRequestHeader('Content-Type', 'application/octet-stream')

  // Send single binary payload stream
  xhr.send(file)
}

const formatBytes = (bytes, decimals = 2) => {
  if (!bytes) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
}

const handleCreateFolder = async () => {
  if (!newFolderName.value.trim()) {
    ElMessage.warning('Please enter a folder name')
    return
  }
  const folderKey = currentPrefix.value + newFolderName.value.trim() + '/'
  
  const ownerPrefix = ownerName.value ? `${ownerName.value}/` : ''
  let baseApiUrl = ''
  if (process.client && window.location.port === '3000') {
    baseApiUrl = 'http://localhost:2001'
  }
  const targetUrl = `${baseApiUrl}/api/cloud/objects/${ownerPrefix}${route.params.bucket}/${folderKey}?is_shared=${isSharedFolder.value ? 'true' : 'false'}`
  
  try {
    await $fetch(targetUrl, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        'Content-Type': 'application/octet-stream'
      },
      body: new Blob([])
    })
    ElMessage.success('Folder created successfully!')
    createFolderDialog.value = false
    newFolderName.value = ''
    fetchFiles()
  } catch (err) {
    console.error('Failed to create folder:', err)
    ElMessage.error('Failed to create folder')
  }
}

const handleFileClick = (row) => {
  if (row.is_dir) {
    navigateToPrefix(row.name)
  } else {
    window.open(getAuthorizedFileUrl(row.name, row.version_id), '_blank')
  }
}

const handleDelete = async (row) => {
  try {
    let confirmMsg = `Are you sure you want to permanently delete "${row.name}"?`
    if (showAllVersions.value && row.version_id && row.version_id !== 'null') {
      confirmMsg = `Are you sure you want to permanently delete version "${row.version_id}" of "${row.name}"?`
    }
    await ElMessageBox.confirm(
      confirmMsg + ' This action cannot be undone.',
      'Confirm File Deletion',
      {
        confirmButtonText: 'Delete File',
        cancelButtonText: 'Cancel',
        type: 'warning',
        confirmButtonClass: 'el-button--danger',
      }
    )

    const ownerPrefix = ownerName.value ? `${ownerName.value}/` : ''
    let endpoint = `/api/cloud/objects/${ownerPrefix}${route.params.bucket}/${row.name}`
    const params = new URLSearchParams()
    if (row.version_id && row.version_id !== 'null') {
      params.append('version_id', row.version_id)
    }
    params.append('is_shared', isSharedFolder.value ? 'true' : 'false')
    const qString = params.toString()
    if (qString) {
      endpoint += `?${qString}`
    }

    await $fetch(endpoint, {
      method: 'DELETE',
      headers: getHeaders()
    })
    ElMessage.success('File deleted successfully!')
    fetchFiles()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('Delete failed. Please try again.')
    }
  }
}

const checkFolderType = async () => {
  try {
    const res = await $fetch('/api/cloud/buckets', { headers: getHeaders() })
    const allBuckets = Array.isArray(res?.buckets) ? res.buckets : []
    const current = allBuckets.find(b => b.bucket === route.params.bucket && b.is_shared === isSharedFolder.value)
    if (current) {
      isSharedFolder.value = current.is_shared || false
      isPublicFolder.value = current.is_public || false
      isOwner.value = current.role === 'owner'
      ownerName.value = current.owner_name || ''
    }
  } catch (err) {
    console.error('Failed to check folder type', err)
  } finally {
    checkingFolder.value = false
  }
}

const toggleVisibility = async (val) => {
  try {
    await $fetch(`/api/cloud/buckets/${route.params.bucket}/public`, {
      method: 'PUT',
      headers: getHeaders(),
      body: { is_public: val, is_shared: isSharedFolder.value }
    })
    isPublicFolder.value = val
    ElMessage.success(`Folder visibility set to ${val ? 'Public' : 'Private'}`)
  } catch (err) {
    console.error('Failed to update folder visibility', err)
    ElMessage.error('Failed to update folder visibility')
    // Revert in case of failure
    isPublicFolder.value = !val
  }
}

const toggleVersioning = async (val) => {
  try {
    await $fetch(`/api/cloud/buckets/${route.params.bucket}/versioning`, {
      method: 'PUT',
      headers: getHeaders(),
      body: { enabled: val, is_shared: isSharedFolder.value }
    })
    isVersioningEnabled.value = val
    ElMessage.success(`S3 Versioning successfully ${val ? 'Enabled' : 'Disabled'}`)
    fetchFiles()
  } catch (err) {
    console.error('Failed to update versioning status', err)
    ElMessage.error('Failed to update versioning status')
    isVersioningEnabled.value = !val
  }
}

let dragCounter = 0

const handleWindowDragEnter = (e) => {
  e.preventDefault()
  dragCounter++
  if (e.dataTransfer.types.includes('Files')) {
    isDragging.value = true
  }
}

const handleWindowDragOver = (e) => {
  e.preventDefault()
}

const handleWindowDragLeave = (e) => {
  e.preventDefault()
  dragCounter--
  if (dragCounter <= 0) {
    isDragging.value = false
    dragCounter = 0
  }
}

const handleWindowDrop = (e) => {
  e.preventDefault()
  isDragging.value = false
  dragCounter = 0
  
  const filesList = e.dataTransfer.files
  if (filesList && filesList.length > 0) {
    triggerUploadConfirmation(filesList[0])
  }
}

onMounted(async () => {
  window.addEventListener('dragenter', handleWindowDragEnter)
  window.addEventListener('dragover', handleWindowDragOver)
  window.addEventListener('dragleave', handleWindowDragLeave)
  window.addEventListener('drop', handleWindowDrop)
  await checkFolderType()
  await fetchFiles()
})

onUnmounted(() => {
  window.removeEventListener('dragenter', handleWindowDragEnter)
  window.removeEventListener('dragover', handleWindowDragOver)
  window.removeEventListener('dragleave', handleWindowDragLeave)
  window.removeEventListener('drop', handleWindowDrop)
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.breadcrumb { 
  display: flex; 
  align-items: center; 
  gap: 12px; 
}
.back-btn {
  font-size: 16px;
  color: #6b7280;
}
.breadcrumb h2 { 
  margin: 0; 
  font-size: 20px; 
  color: #111827; 
}
.separator { color: #9ca3af; }
.actions { 
  display: flex; 
  gap: 12px; 
  align-items: center;
}
.visibility-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f3f4f6;
  padding: 4px 12px;
  border-radius: 20px;
  border: 1px solid #e5e7eb;
}
.visibility-label {
  font-size: 13px;
  font-weight: 500;
  color: #4b5563;
}
.visibility-tag {
  margin-left: 8px;
  font-weight: 600;
  text-transform: uppercase;
}

.files-card {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}
.drag-drop-global-overlay {
  pointer-events: none; /* Prevents cursor overlay flickering from children */
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(255, 255, 255, 0.96);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999; /* Higher than everything else */
  border: 4px dashed #5555e8;
  box-sizing: border-box;
}
.drag-drop-message {
  text-align: center;
  color: #5555e8;
}
.drag-drop-message .upload-icon {
  font-size: 56px;
  margin-bottom: 16px;
  animation: floatIcon 2s infinite ease-in-out;
}
@keyframes floatIcon {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}
.drag-drop-message h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}
.drag-drop-message p {
  margin: 0;
  font-size: 14px;
  color: #4b5563;
}

/* Rename & Confirmation Dialog Styling */
.confirm-dialog-content {
  padding: 10px 0;
}
.file-info-preview {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #f9fafb;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  margin-bottom: 20px;
}
.file-icon-large {
  font-size: 32px;
  color: #5555e8;
  background: #eff6ff;
  padding: 10px;
  border-radius: 8px;
}
.file-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.original-label {
  font-size: 12px;
  color: #9ca3af;
}
.original-name {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  word-break: break-all;
}
.file-size {
  font-size: 12px;
  color: #6b7280;
}
.rename-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.input-label {
  font-size: 13px;
  font-weight: 500;
  color: #4b5563;
}
.rename-input-wrapper {
  margin-top: 4px;
}
.extension-note {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.file-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  font-weight: 500;
  color: #374151;
}
.file-cell:hover { 
  color: #5555e8; 
}
.file-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}
.folder-icon { 
  background: #eff6ff; 
  color: #5555e8; 
}
.document-icon { 
  background: #f3f4f6; 
  color: #6b7280; 
}
.image-preview { 
  border: 1px solid #e5e7eb; 
  background: #f9fafb;
}
</style>
