<template>
  <div class="min-h-screen bg-slate-950 text-white font-sans flex flex-col overflow-hidden">
    <!-- Meeting Header -->
    <header class="h-14 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md px-6 flex items-center justify-between z-20">
      <div class="flex items-center space-x-4">
        <div class="bg-blue-500 p-1.5 rounded-lg">
          <VideoIcon class="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 class="text-sm font-semibold tracking-tight">{{ room?.title || 'Loading meeting...' }}</h1>
          <p class="text-[10px] text-slate-400 font-mono">{{ $route.params.id }}</p>
        </div>
      </div>

      <div class="flex items-center space-x-3">
        <div class="flex -space-x-2 mr-4">
          <div v-for="i in 3" :key="i" class="w-7 h-7 rounded-full border-2 border-slate-900 bg-slate-700 flex items-center justify-center text-[10px] font-bold">
            {{ ['A', 'B', 'C'][i-1] }}
          </div>
        </div>
        <button class="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors">
          Share Link
        </button>
      </div>
    </header>

    <!-- Main Viewport -->
    <main class="flex-1 relative flex items-center justify-center p-6">
      <div class="grid gap-4 w-full h-full max-w-6xl mx-auto" :class="gridClass">
        <!-- Local Video -->
        <div class="relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl group">
          <video ref="localVideo" autoplay muted playsinline class="w-full h-full object-cover mirror"></video>
          <div class="absolute bottom-4 left-4 flex items-center space-x-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg">
            <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span class="text-xs font-medium">You ({{ auth.user?.username || 'Guest' }})</span>
          </div>
          
          <!-- Mic/Cam Status Overlay (Small) -->
          <div class="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button class="p-2 bg-black/40 rounded-full hover:bg-black/60"><MicIcon class="w-4 h-4" /></button>
          </div>
        </div>

        <!-- Remote Videos (Placeholders) -->
        <div v-for="i in participantCount" :key="i" class="relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
          <div class="text-slate-700 flex flex-col items-center">
            <UserIcon class="w-16 h-16 opacity-20 mb-2" />
            <span class="text-xs opacity-40 italic font-light">Waiting for participant...</span>
          </div>
          <div class="absolute bottom-4 left-4 bg-black/40 px-3 py-1.5 rounded-lg">
            <span class="text-xs font-medium">Participant {{ i }}</span>
          </div>
        </div>
      </div>
    </main>

    <!-- Bottom Controls -->
    <footer class="h-24 bg-slate-900/80 backdrop-blur-xl border-t border-slate-800 flex items-center justify-center relative z-20">
      <div class="flex items-center space-x-4">
        <button @click="toggleMic" :class="micActive ? 'btn-control-active' : 'btn-control-inactive'">
          <MicIcon v-if="micActive" class="w-6 h-6" />
          <MicOffIcon v-else class="w-6 h-6" />
        </button>
        
        <button @click="toggleCam" :class="camActive ? 'btn-control-active' : 'btn-control-inactive'">
          <VideoIcon v-if="camActive" class="w-6 h-6" />
          <VideoOffIcon v-else class="w-6 h-6" />
        </button>

        <button class="btn-control-inactive hover:bg-slate-700">
          <MonitorUpIcon class="w-6 h-6" />
        </button>

        <button class="btn-control-inactive hover:bg-slate-700">
          <MessageSquareIcon class="w-6 h-6" />
        </button>

        <button @click="endCall" class="w-16 h-12 bg-red-500 hover:bg-red-600 rounded-2xl flex items-center justify-center transition-all shadow-lg shadow-red-900/20 active:scale-95 mx-4">
          <PhoneOffIcon class="w-6 h-6 text-white" />
        </button>
      </div>

      <!-- Settings Trigger -->
      <div class="absolute right-8">
        <button class="p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-all">
          <SettingsIcon class="w-6 h-6" />
        </button>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { 
  Video as VideoIcon, 
  VideoOff as VideoOffIcon,
  Mic as MicIcon, 
  MicOff as MicOffIcon,
  PhoneOff as PhoneOffIcon,
  MonitorUp as MonitorUpIcon,
  MessageSquare as MessageSquareIcon,
  Settings as SettingsIcon,
  User as UserIcon
} from 'lucide-vue-next'
import { useAuthStore } from '../../../stores/auth'
import { useRoute, navigateTo } from 'nuxt/app'
import { io } from 'socket.io-client'

const route = useRoute()
const auth = useAuthStore()
const room = ref<any>(null)
const participantCount = ref(1)

const micActive = ref(true)
const camActive = ref(true)
const localVideo = ref<HTMLVideoElement | null>(null)
let localStream: MediaStream | null = null
let socket: any = null

const gridClass = computed(() => {
  const total = participantCount.value + 1
  if (total === 1) return 'grid-cols-1'
  if (total === 2) return 'grid-cols-2'
  if (total <= 4) return 'grid-cols-2 grid-rows-2'
  return 'grid-cols-3'
})

onMounted(async () => {
  if (!auth.token) return navigateTo('/login')

  // 1. Fetch Room Info
  try {
    const res = await ($fetch as any)(`/api/zoom/meetings/${route.params.id}`, {
      headers: { Authorization: `Bearer ${auth.token}` }
    })
    room.value = res
  } catch (err) {
    alert('Meeting not found or unauthorized')
    return navigateTo('/home')
  }

  // 2. Setup Local Media
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    if (localVideo.value) {
      localVideo.value.srcObject = localStream
    }
  } catch (err) {
    console.error('Failed to get local media', err)
    camActive.value = false
    micActive.value = false
  }

  // 3. Connect Socket.IO for signaling
  socket = io('/', {
    auth: { token: auth.token },
    query: { roomId: route.params.id }
  })

  socket.on('connect', () => {
    console.log('Connected to signaling server')
    socket.emit('join', { roomId: route.params.id })
  })

  socket.on('user-joined', (data: any) => {
    console.log('User joined:', data)
    participantCount.value++
  })

  socket.on('user-left', (data: any) => {
    console.log('User left:', data)
    participantCount.value = Math.max(0, participantCount.value - 1)
  })
})

onUnmounted(() => {
  if (localStream) {
    localStream.getTracks().forEach(track => track.stop())
  }
  if (socket) {
    socket.disconnect()
  }
})

function toggleMic() {
  micActive.value = !micActive.value
  localStream?.getAudioTracks().forEach(track => track.enabled = micActive.value)
}

function toggleCam() {
  camActive.value = !camActive.value
  localStream?.getVideoTracks().forEach(track => track.enabled = camActive.value)
}

function endCall() {
  if (confirm('Are you sure you want to leave the meeting?')) {
    navigateTo('/home')
  }
}
</script>

<style scoped>
.mirror {
  transform: scaleX(-1);
}

.btn-control-active {
  @apply w-12 h-12 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all text-white border border-white/10;
}

.btn-control-inactive {
  @apply w-12 h-12 rounded-2xl bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-all text-red-500 border border-red-500/20;
}
</style>
