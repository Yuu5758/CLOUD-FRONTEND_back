<template>
  <div class="min-h-screen flex items-center justify-center bg-cover bg-center relative" style="background-image: url('/login-bg.png')">
    <!-- Overlay for sky-like feel -->
    <div class="absolute inset-0 bg-blue-500/10 backdrop-blur-[2px]"></div>

    <div class="z-10 w-full max-w-md p-8 samsung-card">
      <div class="text-center mb-10">
        <h1 class="text-3xl font-light text-slate-800 tracking-tight mb-2">Welcome Back</h1>
        <p class="text-slate-500 font-light">Sign in to your account</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-600 ml-1">NIK</label>
          <input 
            v-model="form.nik"
            type="text" 
            placeholder="Enter NIK"
            class="w-full samsung-input"
            required
          />
        </div>

        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-600 ml-1">Password</label>
          <input 
            v-model="form.password"
            type="password" 
            placeholder="Enter password"
            class="w-full samsung-input"
            required
          />
        </div>

        <div class="flex items-center justify-between py-2">
          <div class="flex items-center">
            <input type="checkbox" id="remember" class="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary">
            <label for="remember" class="ml-2 text-sm text-slate-500">Remember me</label>
          </div>
          <a href="#" class="text-sm text-primary hover:underline">Forgot password?</a>
        </div>

        <button 
          type="submit" 
          class="w-full samsung-btn-primary mt-4 flex items-center justify-center space-x-2"
          :disabled="loading"
        >
          <span v-if="loading" class="animate-spin h-5 w-5 border-2 border-white/30 border-t-white rounded-full"></span>
          <span>{{ loading ? 'Signing in...' : 'Sign In' }}</span>
        </button>
      </form>

      <div class="mt-8 text-center text-sm text-slate-500">
        Don't have an account? <a href="#" class="text-primary font-medium hover:underline">Register</a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useAuthStore } from '../stores/auth'
import { navigateTo, useRuntimeConfig, useNuxtApp } from 'nuxt/app'
import adapter from 'webrtc-adapter' // Adapter.js
import * as mediasoupClient from 'mediasoup-client'
import { io } from 'socket.io-client'

const auth = useAuthStore()
const loading = ref(false)

const form = reactive({
  nik: '',
  password: ''
})

async function handleLogin() {
  loading.value = true
  try {
    // Basic login implementation
    // @ts-ignore - $fetch is a Nuxt auto-import
    const response = await $fetch('/api/auth/login', {
      method: 'POST',
      body: { 
        nik: form.nik, 
        password: form.password 
      }
    }) as any

    auth.setAuth({ id: response.usr_id, id_karyawan: response.id_karyawan, nik: form.nik }, response.token)
    navigateTo('/home')
  } catch (err: any) {
    alert('Login failed: ' + (err.data?.message || err.message))
  } finally {
    loading.value = false
  }
}

// Log versions for verification
console.log('Adapter.js version:', adapter.browserDetails.browser)
console.log('Mediasoup-client initialized')
</script>

<style scoped>
/* Additional fine-tuning for Samsung look */
input::placeholder {
  @apply text-slate-400 font-light;
}
</style>
