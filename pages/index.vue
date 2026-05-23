<template>
  <div class="redirect-container">
    <el-skeleton :rows="3" animated style="width: 300px;" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

onMounted(() => {
  const token = localStorage.getItem('token')
  if (token) {
    // Sesi aktif, arahkan ke dasbor
    router.push('/app')
  } else {
    // Sesi kosong, arahkan ke login
    router.push('/login')
  }
})
</script>

<style scoped>
.redirect-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  width: 100vw;
  background-color: #f3f4f6;
}
</style>
