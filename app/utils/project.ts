import { sections, subjects } from '#shared/subjects'
import { contentPath } from '#shared/paths'

export { contentPath, dataIndex } from '#shared/paths'

export const repositoryUrl = 'https://github.com/nicokempe/governait'
export const researchQueue = repositoryUrl + '/issues?q=is%3Aissue+is%3Aopen'
export const newResearch = repositoryUrl + '/issues/new?template=research.yml'
export const correctionForm = repositoryUrl + '/issues/new?template=correction.yml'

export function sectionFor(path: string) {
  return Object.values(sections).find(key => contentPath(path).split('/')[1] === key)
}

export function displayDate(date: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
}

export const siteLinks = [
  { path: '/', key: 'common.home', icon: 'overview' },
  { path: '/blueprint', key: 'sections.blueprint.title', icon: 'blueprint' },
  { path: '/atlas', key: 'sections.atlas.title', icon: 'atlas' },
  { path: '/questions', key: 'sections.questions.title', icon: 'questions' },
  { path: '/lab', key: 'lab.name', icon: 'lab' },
] as const

const groupIcons = { power: 'bank', economy: 'money', society: 'people', systems: 'world' } as const

/** Ordered groups shared by the sidebar, the Blueprint and the Atlas. */
export const subjectGroups = [...new Set(subjects.map(subject => subject.group))].map(id => ({
  id,
  icon: groupIcons[id],
  topics: subjects.filter(subject => subject.group === id),
}))
