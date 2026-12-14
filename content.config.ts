import { defineCollection, defineContentConfig } from '@nuxt/content'
import { entrySchema } from './shared/schema.ts'

export default defineContentConfig({
  collections: {
    entries: defineCollection({
      type: 'page',
      source: '**/*.md',
      schema: entrySchema,
    }),
  },
})
