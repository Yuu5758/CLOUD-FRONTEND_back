<template>
  <div class="dashboard-container fade-in">
    <!-- Skeleton loader when fetching API data -->
    <div v-if="loading">
      <el-skeleton animated>
        <template #template>
          <el-row :gutter="24" style="margin-bottom: 32px;">
            <el-col :span="8" v-for="i in 3" :key="i">
              <div style="background: #fff; border-radius: 16px; padding: 20px; height: 140px; border: 1px solid #f3f4f6;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
                  <el-skeleton-item variant="text" style="width: 40%; height: 16px;" />
                  <el-skeleton-item variant="circle" style="width: 36px; height: 36px;" />
                </div>
                <el-skeleton-item variant="h1" style="width: 60%; height: 28px; margin-bottom: 12px;" />
                <el-skeleton-item variant="text" style="width: 100%; height: 8px;" />
              </div>
            </el-col>
          </el-row>
          <el-skeleton-item variant="h3" style="width: 150px; height: 20px; margin-bottom: 16px;" />
          <el-skeleton-item variant="rect" style="width: 100%; height: 300px; border-radius: 16px;" />
        </template>
      </el-skeleton>
    </div>

    <div v-else>
      <el-row :gutter="24" class="stats-row">
        <el-col :span="8">
          <el-card shadow="hover" class="stat-card blue-card">
            <div class="stat-header">
              <span>Used Quota</span>
              <el-icon class="stat-icon"><Odometer /></el-icon>
            </div>
            <div class="stat-value">
              {{ formatBytes(stats.used_quota_bytes) }}
              <span class="stat-sub">of {{ formatBytes(stats.total_quota_bytes) }}</span>
            </div>
            <div class="stat-desc">Your personal storage usage</div>
            <el-progress 
              :percentage="calcPercent(stats.used_quota_bytes, stats.total_quota_bytes)" 
              color="#3b82f6" 
              class="stat-progress" 
              :stroke-width="8" 
            />
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover" class="stat-card green-card">
            <div class="stat-header">
              <span>Shared Quota</span>
              <el-icon class="stat-icon"><Share /></el-icon>
            </div>
            <div class="stat-value">{{ formatBytes(stats.shared_quota_bytes) }}</div>
            <div class="stat-desc">Storage shared with team</div>
            <el-progress 
              :percentage="calcPercent(stats.shared_quota_bytes, stats.total_quota_bytes)" 
              color="#10b981" 
              class="stat-progress" 
              :stroke-width="8" 
            />
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover" class="stat-card orange-card">
            <div class="stat-header">
              <span>Total Files</span>
              <el-icon class="stat-icon"><Files /></el-icon>
            </div>
            <div class="stat-value">{{ stats.total_files.toLocaleString() }}</div>
            <div class="stat-desc">Across all your buckets</div>
          </el-card>
        </el-col>
      </el-row>

      <div class="section-title fade-in-delayed">
        <h3>Recent Activity</h3>
      </div>
      
      <el-card shadow="never" class="activity-card fade-in-delayed">
        <div v-if="activities.length > 0" class="activity-timeline">
          <el-timeline>
            <el-timeline-item
              v-for="(activity, index) in activities"
              :key="index"
              :type="getActivityTypeColor(activity.activity_type)"
              :icon="getActivityIcon(activity.activity_type)"
              :timestamp="formatTime(activity.created_at)"
              placement="top"
            >
              <div class="activity-item-content">
                <span class="activity-detail">{{ activity.detail }}</span>
                <span class="activity-bucket-badge">{{ activity.bucket_name }}</span>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
        <el-empty v-else description="No recent activity yet" />
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useState } from '#app'
import { Odometer, Share, Files, Folder, Upload, Delete } from '@element-plus/icons-vue'

definePageMeta({ layout: 'app' })

const stats = ref({
  used_quota_bytes: 0,
  total_quota_bytes: 100000000000,
  shared_quota_bytes: 0,
  total_files: 0
})

const loading = ref(true)
const activities = ref([])

const binaId = useState('binaId')
const secretAccess = useState('secretAccess')

const getHeaders = () => {
  return {
    'x-bina-id': binaId.value || '',
    'x-secret-access': secretAccess.value || ''
  }
}

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const calcPercent = (used, total) => {
  if (!total) return 0
  const p = (used / total) * 100
  return p > 100 ? 100 : parseFloat(p.toFixed(1))
}

const getActivityIcon = (type) => {
  if (type === 'create_bucket') return Folder
  if (type === 'upload_file') return Upload
  if (type === 'delete_file') return Delete
  return Files
}

const getActivityTypeColor = (type) => {
  if (type === 'create_bucket') return 'primary'
  if (type === 'upload_file') return 'success'
  if (type === 'delete_file') return 'danger'
  return 'info'
}

const formatTime = (timeStr) => {
  if (!timeStr) return ''
  try {
    const date = new Date(timeStr)
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (e) {
    return timeStr
  }
}

const fetchStats = async () => {
  try {
    const res = await $fetch('/api/cloud/stats', { headers: getHeaders() })
    stats.value = res
  } catch (e) {
    console.error('Failed to load stats', e)
  } finally {
    loading.value = false
  }
}

const fetchActivities = async () => {
  try {
    const res = await $fetch('/api/cloud/activities', { headers: getHeaders() })
    activities.value = Array.isArray(res) ? res : []
  } catch (e) {
    console.error('Failed to load activities', e)
  }
}

onMounted(() => {
  setTimeout(() => {
    fetchStats()
    fetchActivities()
  }, 500)
})
</script>

<style scoped>
.dashboard-container {
  padding-bottom: 40px;
}

.stats-row {
  margin-bottom: 32px;
  display: flex;
  align-items: stretch;
}

.stat-card {
  border-radius: 16px;
  border: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  position: relative;
  height: 100%;
}

.stat-card :deep(.el-card__body) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
}

.blue-card::before { background: #3b82f6; }
.green-card::before { background: #10b981; }
.orange-card::before { background: #f59e0b; }

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 24px rgba(0,0,0,0.06) !important;
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
}

.stat-icon {
  font-size: 20px;
  padding: 8px;
  border-radius: 8px;
}

.blue-card .stat-icon { color: #3b82f6; background: #eff6ff; }
.green-card .stat-icon { color: #10b981; background: #ecfdf5; }
.orange-card .stat-icon { color: #f59e0b; background: #fffbeb; }

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 16px 0 4px 0;
}

.stat-sub {
  font-size: 14px;
  color: #6b7280;
  font-weight: 400;
}

.stat-desc {
  font-size: 13px;
  color: #9ca3af;
  margin-bottom: 16px;
}

.stat-progress {
  margin-top: auto;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

.activity-card {
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 12px;
}

.activity-timeline {
  padding: 10px 20px 0 10px;
}

.activity-item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.activity-detail {
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.activity-bucket-badge {
  background-color: #f3f4f6;
  color: #6b7280;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 9999px;
  font-weight: 500;
  border: 1px solid #e5e7eb;
}
</style>
