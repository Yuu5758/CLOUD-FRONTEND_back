<template>
  <div class="min-h-screen bg-[#F0F7FF] font-sans">
    <!-- Header -->
    <header class="bg-white/80 backdrop-blur-lg border-b border-blue-100 sticky top-0 z-30">
      <div class="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-full overflow-hidden bg-blue-100 border border-blue-200">
            <img v-if="profile?.foto_url" :src="profile.foto_url" class="w-full h-full object-cover" />
            <div v-else class="w-full h-full flex items-center justify-center text-blue-500 font-bold">
              {{ profile?.username?.charAt(0).toUpperCase() || 'U' }}
            </div>
          </div>
          <div>
            <h2 class="text-sm font-semibold text-slate-800 leading-tight">{{ profile?.nama_lengkap || profile?.username }}</h2>
            <p class="text-[11px] text-slate-500 font-medium">NIK: {{ profile?.nik || '-' }}</p>
          </div>
        </div>
        
        <button @click="handleLogout" class="p-2 hover:bg-red-50 rounded-full transition-colors text-slate-400 hover:text-red-500">
          <LogOutIcon class="w-5 h-5" />
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-5xl mx-auto px-4 py-8">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Create Meeting Card -->
        <div class="samsung-card p-6 flex flex-col items-center text-center space-y-4 hover:shadow-2xl transition-all cursor-pointer group" @click="showCreateModal = true">
          <div class="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200 group-active:scale-95 transition-transform">
            <VideoIcon class="w-8 h-8" />
          </div>
          <div>
            <h3 class="text-lg font-semibold text-slate-800">New Meeting</h3>
            <p class="text-sm text-slate-500 mt-1">Start an instant meeting or schedule one</p>
          </div>
          <button class="samsung-btn-primary w-full py-3">Create Meeting</button>
        </div>

        <!-- Join Meeting Card -->
        <div class="samsung-card p-6 flex flex-col items-center text-center space-y-4 hover:shadow-2xl transition-all group">
          <div class="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-blue-500 shadow-md group-active:scale-95 transition-transform">
            <PlusIcon class="w-8 h-8" />
          </div>
          <div class="w-full">
            <h3 class="text-lg font-semibold text-slate-800">Join Meeting</h3>
            <p class="text-sm text-slate-500 mt-1 mb-4">Enter a code or link to join</p>
            <input v-model="joinId" placeholder="Enter meeting ID" class="samsung-input w-full mb-3 text-center tracking-widest font-mono uppercase" />
          </div>
          <button @click="joinMeeting" class="w-full bg-slate-100 text-slate-700 font-medium py-3 rounded hover:bg-slate-200 transition-colors">Join Meeting</button>
        </div>
      </div>

      <!-- Recent/Scheduled Section -->
      <div class="mt-12">
        <div class="flex items-center justify-between mb-4 px-1">
          <h4 class="text-slate-800 font-semibold">Upcoming Events</h4>
          <button @click="showScheduleModal = true" class="text-xs text-primary font-medium hover:underline flex items-center">
            <CalendarIcon class="w-3 h-3 mr-1" /> Schedule Meeting
          </button>
        </div>
        <div class="samsung-card p-4 flex items-center justify-center text-slate-400 text-sm italic">
          No scheduled meetings for today
        </div>
      </div>
    </main>

    <!-- Create Meeting Modal -->
    <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-6">
        <div>
          <h3 class="text-xl font-semibold text-slate-800">Create New Meeting</h3>
          <p class="text-sm text-slate-500">Give your meeting a name to start</p>
        </div>
        
        <div class="space-y-2">
          <label class="text-xs font-semibold text-slate-500 ml-1">Meeting Title</label>
          <input v-model="meetingTitle" placeholder="Weekly Sync, etc." class="w-full samsung-input" @keyup.enter="handleCreateMeeting" />
        </div>

        <div class="flex space-x-3">
          <button @click="showCreateModal = false" class="flex-1 py-2.5 text-sm font-medium text-slate-500 bg-slate-100 rounded-lg hover:bg-slate-200">Cancel</button>
          <button @click="handleCreateMeeting" class="flex-1 py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-blue-600 shadow-md shadow-blue-100" :disabled="!meetingTitle">Create</button>
        </div>
      </div>
    </div>

    <!-- Schedule Modal (Placeholder for logic) -->
    <div v-if="showScheduleModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-6">
        <div>
          <h3 class="text-xl font-semibold text-slate-800">Schedule Meeting</h3>
          <p class="text-sm text-slate-500">Pick a time and title</p>
        </div>
        
        <div class="space-y-4">
          <div class="space-y-2">
            <label class="text-xs font-semibold text-slate-500 ml-1">Title</label>
            <input v-model="meetingTitle" placeholder="Meeting title" class="w-full samsung-input" />
          </div>
          <div class="space-y-2">
            <label class="text-xs font-semibold text-slate-500 ml-1">Date & Time</label>
            <input type="datetime-local" class="w-full samsung-input" />
          </div>
        </div>

        <div class="flex space-x-3">
          <button @click="showScheduleModal = false" class="flex-1 py-2.5 text-sm font-medium text-slate-500 bg-slate-100 rounded-lg hover:bg-slate-200">Cancel</button>
          <button @click="showScheduleModal = false" class="flex-1 py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-blue-600 shadow-md shadow-blue-100">Schedule</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { LogOut as LogOutIcon, Video as VideoIcon, Plus as PlusIcon, Calendar as CalendarIcon } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import { navigateTo, useNuxtApp } from 'nuxt/app'

const auth = useAuthStore()
const joinId = ref('')
const showCreateModal = ref(false)
const showScheduleModal = ref(false)
const meetingTitle = ref('')

// Manual headers for SSR support
const reqHeaders = useRequestHeaders(['cookie']) as any

const { data: profileData, error } = await useFetch<any>('/api/me', {
  headers: { 
    ...reqHeaders,
    Authorization: `Bearer ${auth.token}` 
  },
  key: 'user-profile'
})

const profile = computed(() => profileData.value?.user)

if (error.value) {
  console.error('Failed to fetch profile', error.value)
}

onMounted(() => {
  if (!auth.token) {
    return navigateTo('/login')
  }
})

async function handleCreateMeeting() {
  if (!meetingTitle.value) return
  
  try {
    // @ts-ignore
    const res = await $fetch('/api/zoom/meetings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth.token}` },
      body: { 
        title: meetingTitle.value
      }
    })
    showCreateModal.value = false
    navigateTo(`/home/meeting/${res}`)
  } catch (err: any) {
    const msg = err.data?.message || err.message || 'Unknown error'
    alert('Failed to create meeting: ' + msg)
  }
}

function joinMeeting() {
  if (!joinId.value) return alert('Please enter a meeting ID')
  navigateTo(`/home/meeting/${joinId.value}`)
}

function handleLogout() {
  auth.logout()
  navigateTo('/login')
}
</script>

<style scoped>
.samsung-card {
  @apply bg-white border border-blue-50/50 shadow-sm rounded-2xl transition-all duration-300;
}
</style>
