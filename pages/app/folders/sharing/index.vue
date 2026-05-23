<template>
  <div class="sharing-page">
    <div class="page-header">
      <div>
        <h2>Sharing Folders</h2>
        <p class="subtitle">Collaborative spaces for department IT members to securely share files</p>
      </div>
      <el-button type="primary" @click="createBucketDialog = true">
        <el-icon style="margin-right: 6px;"><Plus /></el-icon> New Sharing Folder
      </el-button>
    </div>

    <!-- Main Side-by-Side Layout -->
    <el-row :gutter="24" class="main-layout-row">
      <!-- Left Column: Folders List -->
      <el-col :span="13" class="folders-column">
        <el-tabs v-model="activeTab" class="sharing-tabs" @tab-change="handleTabChange">
          <el-tab-pane name="owned">
            <template #label>
              <span class="custom-tab-label">
                <el-icon><FolderOpened /></el-icon> My Shared Folders
              </span>
            </template>

            <div class="tab-content">
              <el-skeleton :loading="loading" animated>
                <template #template>
                  <el-row :gutter="16">
                    <el-col :span="12" v-for="i in 2" :key="i" style="margin-bottom: 16px;">
                      <div class="bucket-card" style="border-color: #f3f4f6; background-color: #f9fafb;">
                        <el-skeleton-item variant="rect" style="width: 40px; height: 40px; border-radius: 8px; margin-right: 12px;" />
                        <div class="bucket-info" style="gap: 6px; flex: 1;">
                          <el-skeleton-item variant="text" style="width: 60%; height: 14px;" />
                          <el-skeleton-item variant="text" style="width: 40%; height: 10px;" />
                        </div>
                      </div>
                    </el-col>
                  </el-row>
                </template>
                <template #default>
                  <el-row v-if="ownedBuckets.length > 0" :gutter="16">
                    <el-col :span="12" v-for="bucket in ownedBuckets" :key="bucket.bucket" style="margin-bottom: 16px;">
                      <div 
                        class="bucket-card" 
                        :class="{ active: selectedBucket === bucket.bucket }"
                        @click="selectBucket(bucket.bucket)"
                      >
                        <div class="bucket-icon">
                          <el-icon><FolderOpened /></el-icon>
                        </div>
                        <div class="bucket-info">
                          <div class="bucket-name">{{ bucket.bucket }}</div>
                          <div class="bucket-owner">Role: Owner</div>
                        </div>
                        <el-icon class="active-chevron" v-if="selectedBucket === bucket.bucket"><ArrowRight /></el-icon>
                      </div>
                    </el-col>
                  </el-row>

                  <el-empty v-else description="You have not created any shared folders yet.">
                    <el-button type="primary" @click="createBucketDialog = true">
                      <el-icon style="margin-right: 6px;"><Plus /></el-icon> Create Shared Folder
                    </el-button>
                  </el-empty>
                </template>
              </el-skeleton>
            </div>
          </el-tab-pane>

          <el-tab-pane name="shared">
            <template #label>
              <span class="custom-tab-label">
                <el-icon><Connection /></el-icon> Shared with Me
              </span>
            </template>

            <div class="tab-content">
              <el-skeleton :loading="loading" animated>
                <template #template>
                  <el-row :gutter="16">
                    <el-col :span="12" v-for="i in 2" :key="i" style="margin-bottom: 16px;">
                      <div class="bucket-card" style="border-color: #f3f4f6; background-color: #f9fafb;">
                        <el-skeleton-item variant="rect" style="width: 40px; height: 40px; border-radius: 8px; margin-right: 12px;" />
                        <div class="bucket-info" style="gap: 6px; flex: 1;">
                          <el-skeleton-item variant="text" style="width: 60%; height: 14px;" />
                          <el-skeleton-item variant="text" style="width: 40%; height: 10px;" />
                        </div>
                      </div>
                    </el-col>
                  </el-row>
                </template>
                <template #default>
                  <el-row v-if="collaboratedBuckets.length > 0" :gutter="16">
                    <el-col :span="12" v-for="bucket in collaboratedBuckets" :key="bucket.bucket" style="margin-bottom: 16px;">
                      <div 
                        class="bucket-card" 
                        :class="{ active: selectedBucket === bucket.bucket }"
                        @click="selectBucket(bucket.bucket)"
                      >
                        <div class="bucket-icon shared">
                          <el-icon><FolderOpened /></el-icon>
                        </div>
                        <div class="bucket-info">
                          <div class="bucket-name">{{ getCleanBucketName(bucket.bucket) }}</div>
                          <div class="bucket-owner">Role: {{ bucket.role }} (Owner: {{ bucket.owner_name }})</div>
                        </div>
                        <el-icon class="active-chevron" v-if="selectedBucket === bucket.bucket"><ArrowRight /></el-icon>
                      </div>
                    </el-col>
                  </el-row>

                  <el-empty v-else description="No shared folders found from other members." />
                </template>
              </el-skeleton>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-col>

      <!-- Right Column: Collaboration Details -->
      <el-col :span="11" class="collab-details-column">
        <div v-if="selectedBucket" class="details-panel">
          <!-- Folder Header -->
          <div class="panel-header">
            <div class="panel-header-title">
              <el-icon class="panel-icon"><FolderOpened /></el-icon>
              <div>
                <h3>{{ getCleanBucketName(selectedBucket) }}</h3>
                <span class="panel-subtitle">
                  {{ isCurrentBucketOwned ? 'Folder owned by you' : `Shared with you by ${currentBucketObj?.owner_name || 'Owner'}` }}
                </span>
              </div>
            </div>
            <div class="header-actions" style="display: flex; gap: 8px; align-items: center;">
              <el-button type="primary" @click="goToBucket(selectedBucket)">
                <el-icon style="margin-right: 6px;"><FolderOpened /></el-icon> Open Folder
              </el-button>
              <el-button 
                v-if="isCurrentBucketOwned" 
                type="danger" 
                plain
                @click="handleDeleteBucket(selectedBucket)"
              >
                <el-icon style="margin-right: 6px;"><Delete /></el-icon> Delete Folder
              </el-button>
            </div>
          </div>

          <!-- Add Collaborator (Only for Owners) -->
          <div v-if="isCurrentBucketOwned" class="collab-action-card">
            <div class="section-title">
              <el-icon><Plus /></el-icon>
              <span>Add Collaborator</span>
            </div>
            <p class="section-desc">Search and invite active department members to join this folder</p>
            
            <el-form label-position="top">
              <el-form-item label="Select Member">
                <el-select
                  v-model="inviteUserId"
                  filterable
                  placeholder="Type NIK or Name to search..."
                  style="width: 100%;"
                >
                  <el-option
                    v-for="user in potentialCollaborators"
                    :key="user.usr_id"
                    :label="`[${user.nik}] ${user.nama_lengkap}`"
                    :value="user.usr_id"
                  />
                </el-select>
              </el-form-item>

              <el-form-item label="Choose Permission Level">
                <div class="perm-options">
                  <div 
                    class="perm-option-card" 
                    :class="{ selected: invitePermission === 'read' }"
                    @click="invitePermission = 'read'"
                  >
                    <el-icon class="perm-icon"><View /></el-icon>
                    <div class="perm-info">
                      <span class="perm-name">Read Only</span>
                      <span class="perm-desc">Can only view and download files. Cannot upload or delete.</span>
                    </div>
                  </div>
                  <div 
                    class="perm-option-card" 
                    :class="{ selected: invitePermission === 'write' }"
                    @click="invitePermission = 'write'"
                  >
                    <el-icon class="perm-icon"><EditPen /></el-icon>
                    <div class="perm-info">
                      <span class="perm-name">Read & Write</span>
                      <span class="perm-desc">Full collaboration. Can upload new files and delete existing ones.</span>
                    </div>
                  </div>
                </div>
              </el-form-item>

              <el-button type="primary" style="width: 100%;" @click="addCollab" :loading="submitting">
                <el-icon style="margin-right: 6px;"><Plus /></el-icon> Add Access
              </el-button>
            </el-form>
          </div>

          <el-divider v-if="isCurrentBucketOwned" />

          <!-- Active Members List -->
          <div class="active-members-card">
            <div class="section-title">
              <el-icon><User /></el-icon>
              <span>Active Team Members</span>
            </div>
            <p class="section-desc">Members who have access to this shared folder</p>

            <div class="members-list-wrapper">
              <el-skeleton :loading="loadingCollabs" animated>
                <template #template>
                  <div class="collab-list">
                    <div v-for="i in 2" :key="i" class="member-item" style="border-color: #f3f4f6; background-color: #f9fafb;">
                      <el-skeleton-item variant="circle" style="width: 38px; height: 38px; margin-right: 12px;" />
                      <div class="member-info" style="gap: 6px;">
                        <el-skeleton-item variant="text" style="width: 50%; height: 14px;" />
                        <div class="member-meta" style="gap: 8px;">
                          <el-skeleton-item variant="text" style="width: 30%; height: 10px;" />
                          <el-skeleton-item variant="text" style="width: 20%; height: 10px;" />
                        </div>
                      </div>
                    </div>
                  </div>
                </template>
                <template #default>
                  <div v-if="activeCollaborators.length > 0" class="collab-list">
                    <div v-for="c in activeCollaborators" :key="c.collaborator_id" class="member-item">
                      <div class="member-avatar">
                        <img 
                          v-if="c.nik && c.nik !== '--' && !failedAvatars.has(c.nik)"
                          :src="`https://laskarbuah-hrd.s3.ap-southeast-3.amazonaws.com/foto_karyawan/${c.nik}.jpg`" 
                          class="member-avatar-img"
                          @error="handleAvatarError(c.nik)"
                        />
                        <span v-else>{{ getInitials(c.nama_lengkap) }}</span>
                      </div>
                      <div class="member-info">
                        <span class="member-name">{{ c.nama_lengkap }}</span>
                        <div class="member-meta">
                          <span class="member-nik">NIK: {{ c.nik }}</span>
                          <span class="member-role" :class="c.permission">
                            {{ c.permission === 'owner' ? 'Owner' : (c.permission === 'write' ? 'Read & Write' : 'Read Only') }}
                          </span>
                        </div>
                      </div>
                      <el-button 
                        v-if="isCurrentBucketOwned && c.permission !== 'owner'"
                        type="danger" 
                        size="small" 
                        plain 
                        circle 
                        @click="removeCollab(c.collaborator_id)"
                      >
                        <el-icon><Delete /></el-icon>
                      </el-button>
                    </div>
                  </div>
                  <div v-else class="empty-members">
                    <el-icon class="empty-icon"><User /></el-icon>
                    <p>No collaborators added yet.</p>
                  </div>
                </template>
              </el-skeleton>
            </div>
          </div>
        </div>

        <div v-else class="placeholder-panel">
          <el-icon class="placeholder-icon"><FolderOpened /></el-icon>
          <h3>No Folder Selected</h3>
          <p>Choose a shared folder from the left pane to manage its collaborators and invite team members.</p>
        </div>
      </el-col>
    </el-row>

    <!-- Create Bucket Dialog -->
    <el-dialog v-model="createBucketDialog" title="Create New Shared Folder" width="400px">
      <el-form>
        <el-form-item label="Folder Name">
          <el-input v-model="newBucketName" placeholder="e.g., project-collaboration" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createBucketDialog = false">Cancel</el-button>
        <el-button type="primary" @click="handleCreateBucket" :loading="creating">Create</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, FolderOpened, Connection, User, ArrowRight, Delete, View, EditPen } from '@element-plus/icons-vue'
import { useState } from '#app'

definePageMeta({ layout: 'app' })

const router = useRouter()
const activeTab = ref('owned')
const loading = ref(false)
const buckets = ref([])

// Bucket Creation
const createBucketDialog = ref(false)
const newBucketName = ref('')
const creating = ref(false)

// Collaborator Management
const selectedBucket = ref('')
const loadingCollabs = ref(false)
const submitting = ref(false)
const activeCollaborators = ref([])
const potentialCollaborators = ref([])
const failedAvatars = ref(new Set())
const handleAvatarError = (nik) => {
  failedAvatars.value.add(nik)
}

// Invitation form inputs
const inviteUserId = ref('')
const invitePermission = ref('read')

const binaId = useState('binaId')
const secretAccess = useState('secretAccess')

const getHeaders = () => {
  return {
    'x-bina-id': binaId.value || '',
    'x-secret-access': secretAccess.value || ''
  }
}

// Categorized Buckets
const ownedBuckets = computed(() => {
  return buckets.value.filter(b => b.role === 'owner')
})

const collaboratedBuckets = computed(() => {
  return buckets.value.filter(b => b.role !== 'owner')
})

const isCurrentBucketOwned = computed(() => {
  if (!selectedBucket.value) return false
  const match = buckets.value.find(b => b.bucket === selectedBucket.value)
  return match ? match.role === 'owner' : false
})

const currentBucketObj = computed(() => {
  if (!selectedBucket.value) return null
  return buckets.value.find(b => b.bucket === selectedBucket.value)
})

const fetchBuckets = async (autoSelect = true) => {
  loading.value = true
  try {
    const res = await $fetch('/api/cloud/sharing', { headers: getHeaders() })
    buckets.value = Array.isArray(res?.buckets) ? res.buckets : []
    
    // Auto select first bucket if available and requested
    if (autoSelect) {
      const activeList = activeTab.value === 'owned' ? ownedBuckets.value : collaboratedBuckets.value
      if (activeList.length > 0) {
        selectBucket(activeList[0].bucket)
      } else {
        selectedBucket.value = ''
      }
    }
  } catch (err) {
    ElMessage.error('Failed to load sharing folders')
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  const activeList = activeTab.value === 'owned' ? ownedBuckets.value : collaboratedBuckets.value
  if (activeList.length > 0) {
    selectBucket(activeList[0].bucket)
  } else {
    selectedBucket.value = ''
  }
}

const handleCreateBucket = async () => {
  if (!newBucketName.value) return
  creating.value = true
  try {
    await $fetch('/api/cloud/buckets', {
      method: 'POST',
      headers: getHeaders(),
      body: { bucket_name: newBucketName.value, is_shared: true }
    })
    ElMessage.success('Shared folder created successfully!')
    createBucketDialog.value = false
    newBucketName.value = ''
    await fetchBuckets(true)
  } catch (err) {
    ElMessage.error('Failed to create folder. Name might be taken.')
  } finally {
    creating.value = false
  }
}

const handleDeleteBucket = async (bucketName) => {
  try {
    await ElMessageBox.confirm(
      `Are you sure you want to permanently delete shared folder "${getCleanBucketName(bucketName)}"? All files, historical versions, and collaborators will be deleted permanently. This action cannot be undone.`,
      'Confirm Folder Deletion',
      {
        confirmButtonText: 'Delete Folder',
        cancelButtonText: 'Cancel',
        type: 'warning',
        confirmButtonClass: 'el-button--danger',
      }
    )

    await $fetch(`/api/cloud/buckets/${encodeURIComponent(bucketName)}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    ElMessage.success('Shared folder deleted successfully!')
    selectedBucket.value = ''
    await fetchBuckets(true)
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error(e.data?.message || 'Failed to delete folder')
    }
  }
}

const selectBucket = async (bucketName) => {
  selectedBucket.value = bucketName
  inviteUserId.value = ''
  invitePermission.value = 'read'
  
  await Promise.all([
    fetchCollaborators(),
    fetchPotentialCollaborators()
  ])
}

const goToBucket = (name) => {
  router.push(`/app/folders/sharing/${encodeURIComponent(name)}`)
}

const getCleanBucketName = (fullName) => {
  if (!fullName) return ''
  const parts = fullName.split('/')
  return parts.length > 1 ? parts[1] : fullName
}

const getBucketOwnerId = (fullName) => {
  if (!fullName) return ''
  const parts = fullName.split('/')
  return parts.length > 1 ? parts[0] : 'Unknown'
}

const getInitials = (name) => {
  if (!name) return ''
  const parts = name.split(' ')
  return parts.map(p => p[0]).slice(0, 2).join('').toUpperCase()
}

const fetchCollaborators = async () => {
  if (!selectedBucket.value) return
  const bucketObj = currentBucketObj.value
  if (!bucketObj) return
  loadingCollabs.value = true
  try {
    const url = bucketObj.role === 'owner'
      ? `/api/cloud/buckets/${bucketObj.bucket}/collabs`
      : `/api/cloud/buckets/${bucketObj.owner_id}/${bucketObj.bucket}/collabs`
    const res = await $fetch(url, {
      headers: getHeaders()
    })
    activeCollaborators.value = Array.isArray(res) ? res : []
  } catch (err) {
    console.error('Failed to load active collaborators', err)
  } finally {
    loadingCollabs.value = false
  }
}

const fetchPotentialCollaborators = async () => {
  try {
    const res = await $fetch('/api/cloud/collaborators/users', {
      headers: getHeaders()
    })
    potentialCollaborators.value = Array.isArray(res) ? res : []
  } catch (err) {
    console.error('Failed to load employee list', err)
  }
}

const addCollab = async () => {
  if (!inviteUserId.value) {
    ElMessage.warning('Please select a member first')
    return
  }
  submitting.value = true
  try {
    await $fetch(`/api/cloud/buckets/${selectedBucket.value}/collab`, {
      method: 'POST',
      headers: getHeaders(),
      body: {
        collaborator_id: inviteUserId.value,
        permission: invitePermission.value
      }
    })
    ElMessage.success('Collaborator invited successfully!')
    inviteUserId.value = ''
    await fetchCollaborators()
  } catch (err) {
    ElMessage.error('Failed to add collaborator. Verify access level.')
  } finally {
    submitting.value = false
  }
}

const removeCollab = async (collaboratorId) => {
  try {
    await $fetch(`/api/cloud/buckets/${selectedBucket.value}/collabs/${collaboratorId}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    ElMessage.success('Member removed successfully')
    await fetchCollaborators()
  } catch (err) {
    ElMessage.error('Failed to remove member')
  }
}

onMounted(() => {
  fetchBuckets(true)
})
</script>

<style scoped>
.sharing-page {
  padding: 8px 0;
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #111827;
}

.subtitle {
  margin: 4px 0 0 0;
  font-size: 13px;
  color: #6b7280;
}

.main-layout-row {
  flex: 1;
  display: flex;
  min-height: 0; /* Important for inner scrolling */
}

.folders-column, .collab-details-column {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.sharing-tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.sharing-tabs :deep(.el-tabs__content) {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
}

.custom-tab-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 14px;
}

.tab-content {
  padding: 16px 4px 16px 0;
}

/* Unified Dynamic Folder Card */
.bucket-card {
  cursor: pointer;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  padding: 16px;
  transition: all 0.25s ease;
  position: relative;
}

.bucket-card:hover {
  transform: translateY(-2px);
  border-color: #4f46e5;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.05);
}

.bucket-card.active {
  border-color: #4f46e5;
  background-color: #f5f3ff;
}

.bucket-icon {
  background-color: #eff6ff;
  color: #3b82f6;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  margin-right: 14px;
}

.bucket-icon.shared {
  background-color: #ecfdf5;
  color: #10b981;
}

.bucket-info {
  flex: 1;
  overflow: hidden;
}

.bucket-name {
  font-weight: 600;
  color: #111827;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bucket-owner {
  color: #6b7280;
  font-size: 12px;
  margin-top: 4px;
}

.active-chevron {
  color: #4f46e5;
  font-size: 16px;
}

/* Detail Panel Styling */
.details-panel {
  border: 1px solid #e5e7eb;
  background-color: #ffffff;
  border-radius: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f3f4f6;
  background-color: #fafafa;
}

.panel-header-title {
  display: flex;
  align-items: center;
  gap: 14px;
  overflow: hidden;
}

.panel-icon {
  background-color: #f5f3ff;
  color: #4f46e5;
  font-size: 24px;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.panel-subtitle {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
  display: block;
}

/* Section Common */
.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
}

.section-desc {
  font-size: 12px;
  color: #6b7280;
  margin: 4px 0 16px 0;
}

/* Collab Action Card (Invite Form) */
.collab-action-card {
  padding: 20px;
}

/* Interactive Permission Option Cards */
.perm-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  width: 100%;
  margin-top: 4px;
}

.perm-option-card {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  gap: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: #ffffff;
}

.perm-option-card:hover {
  border-color: #4f46e5;
  background-color: #fbfbfe;
}

.perm-option-card.selected {
  border-color: #4f46e5;
  background-color: #f5f3ff;
}

.perm-icon {
  font-size: 16px;
  color: #6b7280;
  margin-top: 2px;
}

.perm-option-card.selected .perm-icon {
  color: #4f46e5;
}

.perm-info {
  display: flex;
  flex-direction: column;
}

.perm-name {
  font-weight: 600;
  font-size: 13px;
  color: #111827;
}

.perm-desc {
  font-size: 11px;
  color: #6b7280;
  margin-top: 2px;
  line-height: 1.4;
}

/* Active Members Section */
.active-members-card {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.members-list-wrapper {
  flex: 1;
}

.collab-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.member-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background-color: #f9fafb;
}

.member-avatar {
  background-color: #e0e7ff;
  color: #4f46e5;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  margin-right: 12px;
  overflow: hidden;
}

.member-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.member-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.member-name {
  font-weight: 600;
  font-size: 13px;
  color: #111827;
}

.member-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.member-nik {
  font-size: 11px;
  color: #6b7280;
}

.member-role {
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
}

.member-role.read {
  background-color: #eff6ff;
  color: #2563eb;
}

.member-role.write {
  background-color: #fff7ed;
  color: #ea580c;
}

.member-role.owner {
  background-color: #f5f3ff;
  color: #7c3aed;
  border: 1px solid #ddd6fe;
}

.empty-members {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 0;
  color: #9ca3af;
}

.empty-icon {
  font-size: 28px;
  margin-bottom: 6px;
}

.empty-members p {
  margin: 0;
  font-size: 12px;
}

/* Placeholder Panel Styling */
.placeholder-panel {
  border: 1px dashed #d1d5db;
  background-color: #fafafa;
  border-radius: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
  color: #9ca3af;
}

.placeholder-icon {
  font-size: 48px;
  color: #d1d5db;
  margin-bottom: 12px;
}

.placeholder-panel h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #4b5563;
}

.placeholder-panel p {
  margin: 8px 0 0 0;
  font-size: 13px;
  max-width: 320px;
  line-height: 1.5;
}
</style>
