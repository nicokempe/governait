import { sections, subjects } from '#shared/subjects'

export const repositoryUrl = 'https://github.com/nicokempe/governait'
export const accuracyNotice = 'AI helps research and write these articles. Review focuses on the reasoning and obvious errors. We cannot guarantee accuracy or completeness. Check the original sources before relying on a claim.'

export function subjectTitle(id: string): string {
  return subjects.find(subject => subject.id === id)?.title ?? id
}

/** Static hosts may serve a directory URL for a slashless content path. */
export function contentPath(path: string): string {
  return path.replace(/\/$/, '') || '/'
}

export function sectionFor(path: string) {
  return Object.entries(sections).find(([key]) => path.split('/')[1] === key)?.[1]
}

export function displayDate(date: string): string {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
}

export const researchQueue = repositoryUrl + '/issues?q=is%3Aissue+is%3Aopen'
export const newResearch = repositoryUrl + '/issues/new?template=research.yml'
export const correctionForm = repositoryUrl + '/issues/new?template=correction.yml'
export const siteLinks = [
  { path: '/', name: 'Overview', icon: 'overview' },
  { path: '/blueprint', name: sections.blueprint.title, icon: 'blueprint' },
  { path: '/atlas', name: sections.atlas.title, icon: 'atlas' },
  { path: '/questions', name: sections.questions.title, icon: 'questions' },
  { path: '/lab', name: 'Policy lab', icon: 'lab' },
] as const

/** Ordered subject groups for the sidebar and the Atlas. */
export const subjectGroups = [...new Set(subjects.map(subject => subject.group))].map((name, index) => ({
  name,
  icon: (['bank', 'money', 'people', 'world'] as const)[index] ?? ('atlas' as const),
  topics: subjects.filter(subject => subject.group === name),
} as const))
