import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => {
    const token = useCookie('auth_token', { maxAge: 60 * 60 * 24 * 7 }) // 1 week
    return {
      user: null as any,
      token: token.value as string | null,
    }
  },
  actions: {
    setAuth(user: any, token: string) {
      this.user = user
      this.token = token
      const cookie = useCookie('auth_token', { maxAge: 60 * 60 * 24 * 7 })
      cookie.value = token
    },
    logout() {
      this.user = null
      this.token = null
      const cookie = useCookie('auth_token')
      cookie.value = null
    }
  }
})
