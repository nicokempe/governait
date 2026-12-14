import type { subjects } from './subjects.ts'

type Investigation = {
  id: number
  subject: typeof subjects[number]['id']
  question: string
  path: string
}

type Chapter = {
  id: string
  title: string
  items: (string | Investigation)[]
}

/** Preferred reading order. An issue may precede the Markdown article it commissions. */
const plan: Chapter[] = [
  {
    id: 'foundations', title: 'Mandate & accountability',
    items: [
      '/blueprint/purpose-of-the-state',
      { id: 13, subject: 'constitution-democracy', path: '/blueprint/election-promises', question: 'When should a broken campaign pledge lead to court review or removal?' },
      { id: 8, subject: 'justice-public-safety', path: '/blueprint/parliamentary-immunity', question: 'Would changing parliamentary immunity improve accountability?' },
    ],
  },
  {
    id: 'representation', title: 'Elections & Parliament',
    items: [
      { id: 9, subject: 'constitution-democracy', path: '/blueprint/equal-votes', question: 'Should economic performance influence seat allocation?' },
      { id: 6, subject: 'constitution-democracy', path: '/blueprint/parliament-size', question: 'How small could the Bundestag be and still represent voters?' },
      { id: 7, subject: 'public-administration-integrity', path: '/blueprint/parliamentary-pay', question: 'Should Germany cut and cap parliamentary pay?' },
      { id: 10, subject: 'constitution-democracy', path: '/questions/parliamentary-attendance', question: 'How can Parliament reduce repeated unjustified absences?' },
    ],
  },
  {
    id: 'public-finance', title: 'Taxes & spending',
    items: [
      { id: 4, subject: 'public-finance-taxation', path: '/blueprint/spending-review', question: 'Which spending cuts should Germany consider before raising taxes?' },
      '/atlas/every-100-euros',
    ],
  },
  {
    id: 'delivery', title: 'Contracts & public services',
    items: [
      { id: 5, subject: 'housing-infrastructure-mobility', path: '/blueprint/project-forecasts', question: 'Can independent forecasts expose unrealistic project bids?' },
      { id: 3, subject: 'markets-money', path: '/blueprint/motorway-concessions', question: 'Can motorway service areas offer more choice?' },
      '/questions/school-funding',
    ],
  },
]

export const investigations = plan.flatMap(chapter => chapter.items.filter(item => typeof item !== 'string'))

/** Include every published proposal once, regardless of research PR merge order. */
export function buildBlueprint<Entry extends { path: string, proposal?: string | null }>(entries: Entry[]) {
  const available = new Map(entries.filter(entry => entry.proposal || entry.path.startsWith('/blueprint/'))
    .map(entry => [entry.path, entry]))
  const chapters = plan.map(({ id, title, items }) => ({
    id, title,
    entries: items.flatMap(item => {
      const path = typeof item === 'string' ? item : item.path
      const entry = available.get(path)
      if (!entry) return []
      available.delete(path)
      return [entry]
    }),
  })).filter(chapter => chapter.entries.length)
  if (available.size) {
    chapters.push({ id: 'further-proposals', title: 'Further proposals', entries: [...available.values()].sort((first, second) => first.path.localeCompare(second.path)) })
  }
  return chapters
}
