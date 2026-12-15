import { articleSubjects, buildBlueprint, investigations } from '../../shared/investigations'
import { queryCollection } from '@nuxt/content/server'
import { sections, subjects } from '../../shared/subjects'

/** One public, deterministic index for discovery tools and independent analysis. */
export default defineEventHandler(async (event) => {
  const entries = await queryCollection(event, 'entries')
    .select('path', 'title', 'subject', 'date', 'description', 'summary', 'proposal', 'sources', 'chart', 'related')
    .order('path', 'ASC').all()
  const blueprint = buildBlueprint(entries).map(chapter => ({
    id: chapter.id,
    title: chapter.title,
    overviewPath: chapter.overviewPath,
    paths: chapter.entries.map(entry => entry.path),
  }))
  const questions = investigations.map(({ path, ...issue }) => ({
    ...issue, path: entries.some(entry => entry.path === path) ? path : null,
  }))
  return {
    version: 1, sections, subjects,
    entries: entries.map(entry => ({ ...entry, subjects: articleSubjects(entry) })),
    blueprint, investigations: questions,
  }
})
