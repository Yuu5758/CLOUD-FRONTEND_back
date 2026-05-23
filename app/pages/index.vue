<script setup lang="ts">
import { useAuthStore } from '../stores/auth'
const auth = useAuthStore()

definePageMeta({
  middleware: [
    function (to, from) {
      const auth = useAuthStore()
      if (auth.token) {
        return navigateTo('/home')
      }
      return navigateTo('/login')
    }
  ]
})
</script>

<template>
  <div>Redirecting...</div>
</template>
