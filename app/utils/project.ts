import { sections, subjects } from '#shared/subjects'

export const repositoryUrl = 'https://github.com/nicokempe/governait'
export const accuracyNotice = 'AI helps research and write these articles. Review focuses on the reasoning and obvious errors. We cannot guarantee accuracy or completeness. Check the original sources before relying on a claim.'

export function subjectTitle(id: string): string {
  return subjects.find(subject => subject.id === id)?.title ?? id
}

export function sectionFor(path: string) {
  return Object.entries(sections).find(([key]) => path.split('/')[1] === key)?.[1]
}

export function displayDate(date: string): string {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))
}
