import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-14',
  devtools: { enabled: false },
  modules: ['@nuxt/content', 'nuxt-charts', '@nuxtjs/seo'],
  nuxtCharts: { include: ['DonutChart', 'LineChart'], global: false },
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  content: { experimental: { sqliteConnector: 'native' } },
  site: {
    url: 'https://governait.nke.workers.dev',
    name: 'GOVERNAIT',
    description: 'An open research project exploring how Germany works and how we would rebuild it.',
    defaultLocale: 'en',
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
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
      routes: ['/sitemap.xml', '/robots.txt', '/research.json'],
    },
  },
  typescript: { strict: true },
})
