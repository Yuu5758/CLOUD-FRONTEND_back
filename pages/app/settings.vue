<template>
  <div class="settings-container fade-in">
    <el-row :gutter="24">
      <!-- Profile Card -->
      <el-col :span="8">
        <el-card class="profile-card" shadow="hover">
          <div class="profile-header">
            <el-avatar 
              :size="80" 
              :src="userProfile.foto_url || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" 
              class="profile-avatar"
            />
            <h3 class="profile-name">{{ userProfile.nama_lengkap || 'User' }}</h3>
            <p class="profile-nik">NIK: {{ userProfile.nik || '-' }}</p>
          </div>
          
          <div class="profile-details">
            <div class="detail-item">
              <span class="detail-label">Email</span>
              <span class="detail-value">{{ userProfile.email || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">User ID</span>
              <div class="id-copy-wrapper">
                <code class="user-id-code">{{ userProfile.id || '-' }}</code>
                <el-button 
                  link 
                  :icon="CopyDocument" 
                  @click="copyText(userProfile.id, 'User ID')"
                  class="copy-btn"
                />
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- Cloud API Keys Card -->
      <el-col :span="16">
        <el-card class="keys-card" shadow="hover">
          <template #header>
            <div class="keys-header">
              <span class="keys-title">API Credentials</span>
              <el-tag type="success" size="small" effect="light">Active</el-tag>
            </div>
          </template>

          <div class="keys-body">
            <p class="keys-description">
              Use these credentials to authenticate with the Bina Cloud S3 API. Keep your Secret Access Key secure.
            </p>

            <el-form label-position="top">
              <!-- BINA ID -->
              <el-form-item label="BINA ID (Access Key ID)">
                <div class="credential-input-wrapper">
                  <el-input 
                    v-model="binaId" 
                    readonly
                    class="credential-input"
                  >
                    <template #suffix>
                      <el-button 
                        link 
                        :icon="CopyDocument" 
                        @click="copyText(binaId, 'BINA ID')"
                        style="padding: 0 8px;"
                      />
                    </template>
                  </el-input>
                </div>
              </el-form-item>

              <!-- SECRET ACCESS KEY -->
              <el-form-item label="Secret Access Key">
                <div class="credential-input-wrapper">
                  <el-input 
                    v-model="secretAccess" 
                    :type="showSecret ? 'text' : 'password'"
                    readonly
                    class="credential-input"
                  >
                    <template #suffix>
                      <el-button 
                        link 
                        :icon="showSecret ? View : Hide" 
                        @click="showSecret = !showSecret"
                        style="padding: 0 4px;"
                      />
                      <el-button 
                        link 
                        :icon="CopyDocument" 
                        @click="copyText(secretAccess, 'Secret Access Key')"
                        style="padding: 0 8px;"
                      />
                    </template>
                  </el-input>
                </div>
              </el-form-item>
            </el-form>

            <div class="keys-actions">
              <el-button 
                type="warning" 
                :icon="Refresh" 
                @click="confirmRegenerate = true"
                plain
              >
                Regenerate Credentials
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Confirmation Dialog -->
    <el-dialog
      v-model="confirmRegenerate"
      title="Regenerate Credentials"
      width="400px"
      align-center
    >
      <div style="text-align: center; padding: 10px 0;">
        <el-icon size="48" color="#e6a23c" style="margin-bottom: 16px;"><Warning /></el-icon>
        <p style="font-weight: 600; font-size: 16px; margin: 0 0 8px 0; color: var(--el-text-color-primary);">Are you absolutely sure?</p>
        <p style="color: var(--el-text-color-secondary); font-size: 14px; line-height: 1.5; margin: 0;">
          Regenerating your credentials will invalidate your old BINA ID and Secret Access Key. Any API requests using the old keys will fail immediately.
        </p>
      </div>
      <template #footer>
        <div style="display: flex; justify-content: flex-end; gap: 12px;">
          <el-button @click="confirmRegenerate = false">Cancel</el-button>
          <el-button type="danger" @click="handleRegenerateKeys" :loading="regenerating">
            Regenerate
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useState } from '#app'
import { CopyDocument, View, Hide, Refresh, Warning } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

definePageMeta({ layout: 'app' })

const binaId = useState('binaId')
const secretAccess = useState('secretAccess')

const userProfile = ref({})
const showSecret = ref(false)
const confirmRegenerate = ref(false)
const regenerating = ref(false)

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (!token) return

  try {
    const profileRes = await $fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } })
    if (profileRes && profileRes.user) {
      userProfile.value = profileRes.user
    }
  } catch (err) {
    console.error('Failed to load profile', err)
  }
})

const copyText = (text, label) => {
  if (!text) return
  navigator.clipboard.writeText(text)
    .then(() => {
      ElMessage.success(`${label} copied to clipboard!`)
    })
    .catch((err) => {
      console.error('Failed to copy', err)
      ElMessage.error('Failed to copy to clipboard')
    })
}

const handleRegenerateKeys = async () => {
  const token = localStorage.getItem('token')
  if (!token) return

  regenerating.value = true
  try {
    const res = await $fetch('/api/cloud/keys/regenerate', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })
    
    binaId.value = res.bina_id
    secretAccess.value = res.secret_access
    confirmRegenerate.value = false
    ElMessage.success('New S3 API credentials generated successfully!')
  } catch (err) {
    console.error('Failed to regenerate keys', err)
    ElMessage.error('Failed to regenerate credentials')
  } finally {
    regenerating.value = false
  }
}
</script>

<style scoped>
.settings-container {
  max-width: 1200px;
  margin: 0 auto;
}

.profile-card {
  border-radius: 16px;
  border: 1px solid #e5e7eb;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 16px 0 24px 0;
  border-bottom: 1px solid #f3f4f6;
}

.profile-avatar {
  border: 4px solid #f4f6f8;
  margin-bottom: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
}

.profile-name {
  font-size: 18px;
  font-weight: 700;
  color: #1c2035;
  margin: 0 0 6px 0;
}

.profile-nik {
  font-size: 13px;
  color: #6b7280;
  margin: 0;
  background-color: #f3f4f6;
  padding: 4px 10px;
  border-radius: 20px;
  font-weight: 500;
}

.profile-details {
  padding: 20px 0 8px 0;
}

.detail-item {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
}

.detail-label {
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  text-transform: uppercase;
  margin-bottom: 4px;
}

.detail-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 500;
}

.id-copy-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-id-code {
  font-family: monospace;
  font-size: 14px;
  background-color: #f3f4f6;
  padding: 2px 6px;
  border-radius: 4px;
  color: #0f172a;
}

.copy-btn {
  padding: 0;
  height: auto;
}

.keys-card {
  border-radius: 16px;
  border: 1px solid #e5e7eb;
}

.keys-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.keys-title {
  font-weight: 700;
  font-size: 16px;
  color: #1c2035;
}

.keys-body {
  padding: 8px 0;
}

.keys-description {
  font-size: 14px;
  color: #4b5563;
  margin: 0 0 24px 0;
  line-height: 1.5;
}

.credential-input-wrapper {
  display: flex;
  width: 100%;
}

.credential-input :deep(.el-input__wrapper) {
  padding-right: 4px;
  border-radius: 10px;
}

.credential-input :deep(.el-input__inner) {
  font-family: monospace;
  font-size: 14px;
}

.keys-actions {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #f3f4f6;
}

/* Animations */
.fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
