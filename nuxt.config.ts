import tailwindcss from '@tailwindcss/vite'

const siteUrl = 'https://governait.nke.workers.dev'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-14',
  devtools: { enabled: false },
  modules: ['@nuxt/content', 'nuxt-charts', '@nuxtjs/i18n', '@nuxtjs/seo'],
  i18n: {
    baseUrl: siteUrl,
    defaultLocale: 'en',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    locales: [
      { code: 'en', language: 'en', name: 'English', files: ['en.json', 'lab/en.json'] },
      { code: 'de', language: 'de', name: 'Deutsch', files: ['de.json', 'lab/de.json'] },
    ],
  },
  nuxtCharts: { include: ['DonutChart', 'LineChart'], global: false },
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  content: { experimental: { sqliteConnector: 'native' } },
  site: {
    url: siteUrl,
    name: 'GOVERNAIT',
    defaultLocale: 'en',
  },
  app: {
    head: {
      link: [{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    },
  },
  ogImage: { enabled: false },
  aiReady: { enabled: false },
  skewProtection: { enabled: false },
  nitro: {
    prerender: {
      failOnError: true,
      crawlLinks: true,
      routes: ['/sitemap.xml', '/robots.txt', '/research.json', '/de/research.json', '/de'],
    },
  },
  typescript: { strict: true },
})
