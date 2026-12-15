import { queryCollection } from '@nuxt/content/server'
import type { H3Event } from 'h3'
import { articleSubjects, buildBlueprint, investigations } from '../../shared/investigations'
import { contentPath, publicPath } from '../../shared/paths'
import { subjects } from '../../shared/subjects'
import english from '../../i18n/locales/en.json'
import german from '../../i18n/locales/de.json'

/** Each language exposes its own complete index. Stable ids join the two editions. */
export async function researchIndex(event: H3Event, locale: 'en' | 'de') {
  const messages = locale === 'de' ? german : english
  const pathFor = (path: string) => publicPath(path, locale)
  const rows = await queryCollection(event, 'entries')
    .where('path', locale === 'de' ? 'LIKE' : 'NOT LIKE', '/de/%')
    .select('path', 'title', 'subject', 'date', 'description', 'summary', 'proposal', 'sources', 'chart', 'related')
    .order('path', 'ASC').all()
  const entries = rows.map(row => ({ ...row, path: contentPath(row.path) }))
  const blueprint = buildBlueprint(entries).map(chapter => ({
    id: chapter.id,
    title: messages.chapters[chapter.id as keyof typeof messages.chapters],
    group: messages.groups[chapter.group as keyof typeof messages.groups],
    overviewPath: chapter.overviewPath && pathFor(chapter.overviewPath),
    paths: chapter.entries.map(entry => pathFor(entry.path)),
  }))
  const questions = investigations.map(({ path, ...issue }) => ({
    ...issue,
    question: messages.issues[('issue' + issue.id) as keyof typeof messages.issues],
    path: entries.some(entry => entry.path === path) ? pathFor(path) : null,
  }))
  return {
    version: 1, locale, sections: messages.sections,
    subjects: subjects.map(({ id, group }) => ({ id, group: messages.groups[group], ...messages.topics[id] })),
    entries: entries.map(entry => ({
      ...entry, path: pathFor(entry.path), related: entry.related.map(pathFor), subjects: articleSubjects(entry),
    })),
    blueprint, investigations: questions,
  }
}
