<template>
  <div class="login-container">
    <div class="logo-container">
      <div class="myna-logo">
        <img src="/logo.png" alt="Bina Cloud" class="main-logo" />
        <span class="logo-text">Bina Cloud</span>
      </div>
    </div>
    
    <div class="login-card">
      <h1 class="card-title">Login</h1>
      <p class="card-subtitle">Welcome to Bina Cloud, please enter your NIK and password</p>

      <div class="google-btn-wrapper">
        <div ref="googleButtonRef"></div>
      </div>

      <div class="divider">
        <span class="divider-text">or</span>
      </div>

      <el-form label-position="top" @submit.prevent="handleLogin">
        <el-form-item label="NIK">
          <el-input v-model="form.nik" placeholder="Enter your NIK" size="large" />
        </el-form-item>

        <el-form-item label="Password">
          <el-input v-model="form.password" type="password" placeholder="••••••••••••" show-password size="large" />
        </el-form-item>

        <div class="form-actions">
          <el-switch v-model="form.remember" active-text="Remember Me" />
        </div>

        <el-button type="primary" native-type="submit" class="submit-btn" size="large" :loading="loading" @click="handleLogin">
          Login
        </el-button>
      </el-form>
    </div>

    <footer class="login-footer">
      <span>© 2025 Bina Cloud</span>
    </footer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'

useHead({
  script: [
    { src: 'https://accounts.google.com/gsi/client', async: true, defer: true }
  ]
})

const loading = ref(false)
const googleButtonRef = ref(null)
const form = reactive({
  nik: '',
  password: '',
  remember: false
})

const handleCredentialResponse = async (response) => {
  try {
    loading.value = true
    const res = await $fetch('/api/auth/google/it', {
      method: 'POST',
      body: {
        id_token: response.credential
      }
    })
    localStorage.setItem('token', res.token)
    
    ElMessage.success('Google login successful!')
    useRouter().push('/app')
  } catch (err) {
    console.error(err)
    ElMessage.error(err.data || 'Google login failed or unauthorized')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (localStorage.getItem('token')) {
    useRouter().push('/app')
    return
  }

  const initGoogle = () => {
    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: "317771325118-8d1cre70kcf7s1bfiugse1br8vm76r65.apps.googleusercontent.com",
        callback: handleCredentialResponse
      });
      window.google.accounts.id.renderButton(
        googleButtonRef.value,
        { theme: "outline", size: "large", text: "continue_with" }
      );
    } else {
      setTimeout(initGoogle, 100);
    }
  };
  initGoogle();
})

const handleLogin = async () => {
  if (!form.nik || !form.password) {
    ElMessage.error('Please enter NIK and password')
    return
  }

  loading.value = true
  try {
    const response = await $fetch('/api/auth/login/it', {
      method: 'POST',
      body: {
        nik: form.nik,
        password: form.password
      }
    })
    
    // Process login success
    localStorage.setItem('token', response.token)

    ElMessage.success('Login successful!')
    useRouter().push('/app')
    
  } catch (err) {
    console.error(err)
    ElMessage.error(err.data || 'Invalid credentials or server error')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 20px;
}

.logo-container {
  margin-bottom: 2rem;
}

.myna-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.main-logo {
  height: 70px;
  width: auto;
  object-fit: contain;
}

.logo-text {
  font-size: 22px;
  font-weight: 800;
  color: #1c2035;
  letter-spacing: -0.5px;
}

.login-card {
  background: white;
  border-radius: 12px;
  padding: 32px;
  width: 100%;
  max-width: 380px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
}

.card-title {
  margin: 0 0 6px 0;
  font-size: 20px;
  font-weight: 600;
  color: #111827;
}

.card-subtitle {
  margin: 0 0 24px 0;
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
}

.google-btn-wrapper {
  display: flex;
  justify-content: center;
  width: 100%;
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 24px 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #e5e7eb;
}

.divider-text {
  padding: 0 16px;
  color: #9ca3af;
  font-size: 13px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #374151;
  padding-bottom: 4px;
  font-size: 13px;
}

.form-actions {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
}

:deep(.el-switch__label) {
  color: #4b5563;
  font-size: 13px;
}

.submit-btn {
  width: 100%;
  border-radius: 8px;
  font-weight: 600;
  margin-bottom: 24px;
}

.card-links {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.link {
  color: #111827;
  text-decoration: none;
  font-size: 13px;
  font-weight: 500;
}

.link:hover {
  text-decoration: underline;
}

.login-footer {
  margin-top: auto;
  padding-top: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: #111827;
  font-size: 13px;
  font-weight: 500;
}

.login-footer a {
  color: inherit;
  text-decoration: none;
}

.login-footer a:hover {
  text-decoration: underline;
}

.dot {
  color: #6b7280;
}

/* Responsive adjustments */
@media (max-width: 480px) {
  .login-card {
    padding: 24px;
  }
}
</style>
