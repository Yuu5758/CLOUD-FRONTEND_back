<template>
  <div class="buckets-page">
    <div class="page-header">
      <h2>My Buckets</h2>
      <el-button type="primary" @click="createDialogVisible = true">
        <el-icon><Plus /></el-icon> Create Bucket
      </el-button>
    </div>

    <div v-loading="loading" class="content-wrapper">
      <el-row v-if="buckets.length > 0" :gutter="20" class="buckets-grid">
      <el-col :span="6" v-for="bucket in buckets" :key="bucket.bucket" style="margin-bottom: 20px;">
        <el-card shadow="hover" class="bucket-card" @click="goToBucket(bucket.bucket)">
          <div class="bucket-icon">
            <el-icon><Box /></el-icon>
          </div>
          <div class="bucket-info">
            <div class="bucket-name">{{ bucket.bucket }}</div>
            <div class="bucket-owner">Role: {{ bucket.role }}</div>
          </div>
          <el-button 
            v-if="bucket.role === 'owner'"
            type="danger" 
            link 
            style="margin-left: 8px; font-size: 16px; padding: 8px;"
            @click.stop="handleDeleteBucket(bucket.bucket)"
          >
            <el-icon><Delete /></el-icon>
          </el-button>
        </el-card>
      </el-col>
      </el-row>

      <el-empty 
        v-else-if="!loading" 
        description="No buckets found. Create your first storage bucket to get started!"
      >
        <el-button type="primary" @click="createDialogVisible = true">
          <el-icon><Plus /></el-icon> Create Bucket
        </el-button>
      </el-empty>
    </div>

    <!-- Create Bucket Dialog -->
    <el-dialog v-model="createDialogVisible" title="Create New Bucket" width="400px">
      <el-form>
        <el-form-item label="Bucket Name">
          <el-input v-model="newBucketName" placeholder="e.g., finance-docs" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="createDialogVisible = false">Cancel</el-button>
          <el-button type="primary" @click="handleCreateBucket" :loading="creating">Create</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Box, Plus, Delete } from '@element-plus/icons-vue'
import { useState } from '#app'

definePageMeta({ layout: 'app' })

const router = useRouter()
const buckets = ref([])
const createDialogVisible = ref(false)
const newBucketName = ref('')
const creating = ref(false)
const loading = ref(true)

const binaId = useState('binaId')
const secretAccess = useState('secretAccess')

const getHeaders = () => {
  return {
    'x-bina-id': binaId.value || '',
    'x-secret-access': secretAccess.value || ''
  }
}

const fetchBuckets = async () => {
  loading.value = true
  try {
    const res = await $fetch('/api/cloud/buckets', {
      headers: getHeaders()
    })
    buckets.value = Array.isArray(res?.buckets) ? res.buckets : []
  } catch (err) {
    ElMessage.error('Failed to load buckets')
  } finally {
    loading.value = false
  }
}

const goToBucket = (name) => {
  router.push(`/app/folders/${name}`)
}

const handleCreateBucket = async () => {
  if (!newBucketName.value) return
  creating.value = true
  try {
    await $fetch('/api/cloud/buckets', {
      method: 'POST',
      headers: getHeaders(),
      body: { bucket_name: newBucketName.value, is_shared: false }
    })
    ElMessage.success('Bucket created successfully')
    createDialogVisible.value = false
    newBucketName.value = ''
    await fetchBuckets()
  } catch (err) {
    ElMessage.error(err.data || 'Failed to create bucket')
  } finally {
    creating.value = false
  }
}

const handleDeleteBucket = async (bucketName) => {
  try {
    await ElMessageBox.confirm(
      `Are you sure you want to permanently delete bucket "${bucketName}"? All files, historical versions, and collaborators will be deleted permanently. This action cannot be undone.`,
      'Confirm Bucket Deletion',
      {
        confirmButtonText: 'Delete Bucket',
        cancelButtonText: 'Cancel',
        type: 'warning',
        confirmButtonClass: 'el-button--danger',
      }
    )

    await $fetch(`/api/cloud/buckets/${bucketName}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    ElMessage.success('Bucket deleted successfully!')
    fetchBuckets()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error(e.data?.message || 'Failed to delete bucket')
    }
  }
}

onMounted(() => {
  fetchBuckets()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  color: #111827;
}

.content-wrapper {
  min-height: 400px;
}

.bucket-card {
  cursor: pointer;
  border-radius: 12px;
  display: flex;
  align-items: center;
  padding: 16px;
  transition: all 0.2s ease;
}

.bucket-card:hover {
  transform: translateY(-2px);
}

.bucket-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  padding: 0;
  width: 100%;
}

.bucket-icon {
  background-color: #eff6ff;
  color: #5555e8;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-right: 16px;
}

.bucket-info {
  flex: 1;
  overflow: hidden;
}

.bucket-name {
  font-weight: 600;
  color: #111827;
  font-size: 15px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bucket-owner {
  color: #6b7280;
  font-size: 12px;
  margin-top: 4px;
}
</style>
