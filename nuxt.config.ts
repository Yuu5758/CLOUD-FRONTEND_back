// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devServer: {
    port: 1994
  },
  modules: [
    '@element-plus/nuxt'
  ],
  devtools: { enabled: true },
  nitro: {
    devProxy: {
      '/api': {
        target: 'https://api.bina57.app/api',
        changeOrigin: true
      }
    }
  },
  build: {
    transpile: ['element-plus']
  },
  alias: {
    'dayjs/dayjs.min.js': 'dayjs/esm/index'
  },
  css: [
    '~/assets/css/main.css'
  ]
})
