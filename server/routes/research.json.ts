import { queryCollection } from '@nuxt/content/server'
import { sections, subjects } from '../../shared/subjects'

/** One public, deterministic index for discovery tools and independent analysis. */
export default defineEventHandler(async (event) => {
  const entries = await queryCollection(event, 'entries')
    .select('path', 'title', 'subject', 'date', 'description', 'summary', 'proposal', 'sources', 'chart', 'related')
    .order('path', 'ASC').all()
  return { version: 1, sections, subjects, entries }
})
