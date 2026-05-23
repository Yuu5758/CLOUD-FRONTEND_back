<template>
  <div class="app-layout">
    <aside class="sidebar">
      <div class="sidebar-header">
        <img src="/logo.png" alt="Bina Cloud" class="sidebar-logo" />
        <span class="sidebar-title">Bina Cloud</span>
      </div>
      
      <el-menu :default-active="route.path" router class="sidebar-menu" :collapse="false">
        <el-menu-item index="/app">
          <el-icon><Odometer /></el-icon>
          <template #title>Dashboard</template>
        </el-menu-item>
        <el-menu-item index="/app/folders">
          <el-icon><FolderOpened /></el-icon>
          <template #title>My Folders</template>
        </el-menu-item>
        <el-menu-item index="/app/folders/sharing">
          <el-icon><Share /></el-icon>
          <template #title>Sharing Folders</template>
        </el-menu-item>
        <el-menu-item index="/app/settings">
          <el-icon><User /></el-icon>
          <template #title>User Settings</template>
        </el-menu-item>
        <el-menu-item index="/app/docs">
          <el-icon><Document /></el-icon>
          <template #title>API Docs</template>
        </el-menu-item>
      </el-menu>
      
      <div class="sidebar-footer">
        <el-button class="logout-btn" type="danger" :icon="SwitchButton" plain @click="handleLogout">
          Logout
        </el-button>
      </div>
    </aside>

    <div class="main-wrapper">
      <header class="topbar">
        <div class="topbar-left">
          <!-- Page Title Breadcrumb -->
          <span class="page-title">{{ pageTitle }}</span>
        </div>
        <div class="topbar-right">
          <el-skeleton :loading="!isReady" animated style="display: flex; align-items: center;">
            <template #template>
              <div class="user-profile" style="display: flex; align-items: center; gap: 10px; width: 130px;">
                <el-skeleton-item variant="circle" style="width: 24px; height: 24px; flex-shrink: 0;" />
                <el-skeleton-item variant="text" style="width: 60px; height: 14px;" />
              </div>
            </template>
            <template #default>
              <div class="user-profile">
                <el-avatar size="small" :src="userProfile.foto_url || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" />
                <span class="user-name">{{ userProfile.nama_lengkap || 'User' }}</span>
              </div>
            </template>
          </el-skeleton>
        </div>
      </header>

      <main class="content-area" v-if="isReady">
        <slot />
      </main>
      <div v-else class="content-loading">
        <!-- Dynamic Skeleton based on Route -->
        <el-skeleton animated>
          <template #template>
            <!-- Folder Details / List Skeleton -->
            <div v-if="route.path.startsWith('/app/folders') && route.params.bucket">
              <!-- Breadcrumbs and actions row -->
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <el-skeleton-item variant="text" style="width: 200px; height: 24px;" />
                <div style="display: flex; gap: 12px; align-items: center;">
                  <!-- Visibility Toggle Skeleton -->
                  <div style="display: flex; align-items: center; gap: 8px; background: #f3f4f6; padding: 4px 12px; border-radius: 20px; border: 1px solid #e5e7eb;">
                    <el-skeleton-item variant="text" style="width: 50px; height: 13px;" />
                    <el-skeleton-item variant="text" style="width: 40px; height: 20px; border-radius: 10px;" />
                    <el-skeleton-item variant="circle" style="width: 16px; height: 16px;" />
                  </div>
                  <!-- Versioning Toggle Skeleton -->
                  <div style="display: flex; align-items: center; gap: 8px; background: #f3f4f6; padding: 4px 12px; border-radius: 20px; border: 1px solid #e5e7eb;">
                    <el-skeleton-item variant="text" style="width: 60px; height: 13px;" />
                    <el-skeleton-item variant="text" style="width: 40px; height: 20px; border-radius: 10px;" />
                    <el-skeleton-item variant="circle" style="width: 16px; height: 16px;" />
                  </div>
                  <!-- Button Skeletons -->
                  <el-skeleton-item variant="button" style="width: 110px; height: 36px;" />
                  <el-skeleton-item variant="button" style="width: 110px; height: 36px;" />
                </div>
              </div>
              <!-- Folder Content Grid / Table Skeleton -->
              <div style="background: #fff; border-radius: 16px; padding: 24px; border: 1px solid #e5e7eb;">
                <!-- Toolbar Search Input Skeleton -->
                <div style="display: flex; align-items: center; margin-bottom: 20px;">
                  <el-skeleton-item variant="rect" style="width: 320px; height: 32px; border-radius: 6px;" />
                </div>

                <div v-for="i in 5" :key="i" style="display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid #f3f4f6;">
                  <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
                    <el-skeleton-item variant="circle" style="width: 32px; height: 32px; flex-shrink: 0;" />
                    <el-skeleton-item variant="text" style="width: 40%; height: 16px;" />
                  </div>
                  <div style="display: flex; gap: 40px; align-items: center;">
                    <el-skeleton-item variant="text" style="width: 80px; height: 14px;" />
                    <el-skeleton-item variant="text" style="width: 140px; height: 14px;" />
                    <div style="display: flex; gap: 8px;">
                      <el-skeleton-item variant="circle" style="width: 24px; height: 24px;" />
                      <el-skeleton-item variant="circle" style="width: 24px; height: 24px;" />
                      <el-skeleton-item variant="circle" style="width: 24px; height: 24px;" />
                    </div>
                  </div>
                </div>

                <!-- Bottom Pagination Skeleton -->
                <div style="display: flex; align-items: center; gap: 12px; margin-top: 20px;">
                  <el-skeleton-item variant="rect" style="width: 110px; height: 32px; border-radius: 6px;" />
                  <div style="display: flex; gap: 6px;">
                    <el-skeleton-item variant="rect" style="width: 32px; height: 32px; border-radius: 4px;" />
                    <el-skeleton-item variant="rect" style="width: 32px; height: 32px; border-radius: 4px;" />
                    <el-skeleton-item variant="rect" style="width: 32px; height: 32px; border-radius: 4px;" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Buckets List Page Skeleton -->
            <div v-else-if="route.path === '/app/folders' || route.path === '/app/folders/'">
              <!-- Header Row -->
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <el-skeleton-item variant="text" style="width: 120px; height: 24px;" />
                <el-skeleton-item variant="button" style="width: 130px; height: 36px;" />
              </div>
              <!-- Buckets Card Grid Skeleton -->
              <el-row :gutter="20">
                <el-col :span="6" v-for="i in 4" :key="i" style="margin-bottom: 20px;">
                  <div style="background: #fff; border-radius: 12px; padding: 16px; border: 1px solid #f3f4f6; display: flex; align-items: center; gap: 16px;">
                    <el-skeleton-item variant="rect" style="width: 48px; height: 48px; border-radius: 12px; flex-shrink: 0;" />
                    <div style="flex: 1; display: flex; flex-direction: column; gap: 8px;">
                      <el-skeleton-item variant="text" style="width: 60%; height: 15px;" />
                      <el-skeleton-item variant="text" style="width: 40%; height: 12px;" />
                    </div>
                  </div>
                </el-col>
              </el-row>
            </div>

            <!-- Sharing Folders Page Skeleton -->
            <div v-else-if="route.path.startsWith('/app/folders/sharing')">
              <!-- Header Row -->
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  <el-skeleton-item variant="text" style="width: 150px; height: 24px;" />
                  <el-skeleton-item variant="text" style="width: 320px; height: 14px;" />
                </div>
                <el-skeleton-item variant="button" style="width: 160px; height: 36px;" />
              </div>
              
              <!-- Two Column Layout -->
              <el-row :gutter="24">
                <!-- Left Column -->
                <el-col :span="13">
                  <!-- Tab Bar Skeleton -->
                  <div style="display: flex; gap: 20px; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px; margin-bottom: 20px;">
                    <el-skeleton-item variant="text" style="width: 130px; height: 16px;" />
                    <el-skeleton-item variant="text" style="width: 130px; height: 16px;" />
                  </div>
                  <!-- Cards list -->
                  <el-row :gutter="16">
                    <el-col :span="12" v-for="i in 2" :key="i" style="margin-bottom: 16px;">
                      <div class="bucket-card" style="border-color: #f3f4f6; background-color: #f9fafb; display: flex; align-items: center; padding: 16px; border-radius: 12px; border: 1px solid #e5e7eb;">
                        <el-skeleton-item variant="rect" style="width: 40px; height: 40px; border-radius: 8px; margin-right: 12px; flex-shrink: 0;" />
                        <div style="flex: 1; display: flex; flex-direction: column; gap: 6px;">
                          <el-skeleton-item variant="text" style="width: 60%; height: 14px;" />
                          <el-skeleton-item variant="text" style="width: 40%; height: 10px;" />
                        </div>
                      </div>
                    </el-col>
                  </el-row>
                </el-col>
                
                <!-- Right Column -->
                <el-col :span="11">
                  <div style="background: #fff; border-radius: 16px; padding: 24px; border: 1px solid #e5e7eb; height: 350px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 16px;">
                    <el-skeleton-item variant="circle" style="width: 48px; height: 48px;" />
                    <el-skeleton-item variant="text" style="width: 120px; height: 16px;" />
                  </div>
                </el-col>
              </el-row>
            </div>

            <!-- Default / Dashboard Skeleton -->
            <div v-else>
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
            </div>
          </template>
        </el-skeleton>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useState } from '#app'
import { Odometer, FolderOpened, Document, User, SwitchButton, Share } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const binaId = useState('binaId', () => '')
const secretAccess = useState('secretAccess', () => '')
const isReady = ref(false)
const userProfile = ref({})

const pageTitle = computed(() => {
  if (route.path === '/app') return 'Dashboard'
  if (route.path.startsWith('/app/folders/sharing')) return 'Sharing Folders'
  if (route.path.startsWith('/app/folders')) return 'My Folders'
  if (route.path === '/app/docs') return 'API Documentation'
  return 'Bina Cloud'
})

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push('/login')
    return
  }

  try {
    const [keysRes, profileRes] = await Promise.all([
      $fetch('/api/cloud/keys/me', { headers: { Authorization: `Bearer ${token}` } }),
      $fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } })
    ])
    
    binaId.value = keysRes.bina_id
    secretAccess.value = keysRes.secret_access
    
    if (profileRes && profileRes.user) {
      userProfile.value = profileRes.user
    }
    
    isReady.value = true
  } catch (err) {
    console.error('Failed to fetch keys', err)
    ElMessage.error('Session expired')
    handleLogout()
  }
})

const handleLogout = () => {
  localStorage.removeItem('token')
  router.push('/')
}
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  width: 100%;
  background-color: #f4f6f8;
  overflow: hidden;
}

.sidebar {
  width: 260px;
  background-color: #ffffff;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  z-index: 10;
}

.sidebar-header {
  height: 64px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid #e5e7eb;
  gap: 12px;
}

.sidebar-logo {
  height: 32px;
  width: auto;
  transition: transform 0.3s ease;
}

.sidebar-header:hover .sidebar-logo {
  transform: scale(1.05) rotate(-2deg);
}

.sidebar-title {
  font-size: 18px;
  font-weight: 700;
  color: #1c2035;
  background: linear-gradient(90deg, #1c2035 0%, #3b82f6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  padding-top: 16px;
}

.main-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  height: 64px;
  background-color: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);
  z-index: 5;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px;
  border-radius: 8px;
  background-color: #f9fafb;
  border: 1px solid #f3f4f6;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid #f3f4f6;
}

.logout-btn {
  width: 100%;
  justify-content: flex-start;
  font-weight: 500;
}

.logout-btn :deep(.el-icon) {
  margin-right: 10px !important;
}

.content-area {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.content-loading {
  padding: 24px;
}
</style>
