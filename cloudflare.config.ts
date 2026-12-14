import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'governait',
    compatibilityDate: '2026-12-14',
    assets: { htmlHandling: 'drop-trailing-slash', notFoundHandling: '404-page' },
    observability: {
      enabled: true,
      redactQueryString: true,
      headSamplingRate: 0.05,
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
  },
})
