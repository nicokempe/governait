import type { subjects } from './subjects.ts'

type Subject = typeof subjects[number]['id']
type Investigation = {
  id: number
  subject: Subject
  question: string
  path: string
}

type Chapter = {
  id: string
  title: string
  overview: string
  subjects: Subject[]
  items: (string | Investigation)[]
}

/** Overview first, then specific rules. Explicit placements take priority over subject defaults. */
export const chapterPlan: Chapter[] = [
  {
    id: 'foundations', title: 'Rights & duties', overview: '/blueprint/purpose-of-the-state',
    subjects: ['constitution-democracy'],
    items: [
      { id: 13, subject: 'constitution-democracy', path: '/blueprint/election-promises', question: 'When should a broken campaign pledge lead to court review or removal?' },
      { id: 8, subject: 'justice-public-safety', path: '/blueprint/parliamentary-immunity', question: 'Would changing parliamentary immunity improve accountability?' },
    ],
  },
  {
    id: 'representation', title: 'Parliament', overview: '/blueprint/parliamentary-system',
    subjects: [],
    items: [
      { id: 9, subject: 'constitution-democracy', path: '/blueprint/equal-votes', question: 'Should economic performance influence seat allocation?' },
      { id: 6, subject: 'constitution-democracy', path: '/blueprint/parliament-size', question: 'How small could the Bundestag be and still represent voters?' },
      { id: 7, subject: 'public-administration-integrity', path: '/blueprint/parliamentary-pay', question: 'Should Germany cut and cap parliamentary pay?' },
      { id: 10, subject: 'constitution-democracy', path: '/questions/parliamentary-attendance', question: 'How can Parliament reduce repeated unjustified absences?' },
    ],
  },
  {
    id: 'administration', title: 'Public services', overview: '/blueprint/public-services',
    subjects: ['public-administration-integrity'], items: [],
  },
  {
    id: 'justice', title: 'Justice & safety', overview: '/blueprint/justice-and-safety',
    subjects: ['justice-public-safety'], items: [],
  },
  {
    id: 'public-finance', title: 'Taxes & budget', overview: '/blueprint/revenue-and-budget',
    subjects: ['public-finance-taxation'],
    items: [
      { id: 4, subject: 'public-finance-taxation', path: '/blueprint/spending-review', question: 'Which spending cuts should Germany consider before raising taxes?' },
      '/atlas/every-100-euros',
    ],
  },
  {
    id: 'economy', title: 'Markets & work', overview: '/blueprint/economic-model',
    subjects: ['markets-money', 'work-enterprise'],
    items: [
      { id: 3, subject: 'markets-money', path: '/blueprint/motorway-concessions', question: 'Can motorway service areas offer more choice?' },
    ],
  },
  {
    id: 'protection', title: 'Health & welfare', overview: '/blueprint/social-protection',
    subjects: ['families-migration-protection', 'health-care'], items: [],
  },
  {
    id: 'learning', title: 'Education & culture', overview: '/blueprint/learning-and-culture',
    subjects: ['education-research', 'culture-media-civil-society'], items: ['/questions/school-funding'],
  },
  {
    id: 'delivery', title: 'Land & utilities', overview: '/blueprint/land-energy-and-water',
    subjects: ['housing-infrastructure-mobility', 'energy-climate-resources'],
    items: [
      { id: 5, subject: 'housing-infrastructure-mobility', path: '/blueprint/project-forecasts', question: 'Can independent forecasts expose unrealistic project bids?' },
    ],
  },
  {
    id: 'international', title: 'Foreign affairs', overview: '/blueprint/international-cooperation',
    subjects: ['foreign-affairs-defence-resilience'], items: [],
  },
]

export const investigations = chapterPlan.flatMap(chapter => chapter.items.filter(item => typeof item !== 'string'))

type Article = { path: string, subject: string }

/** Chapter overviews can span several subjects. A regular article keeps its single primary subject. */
export function articleSubjects(entry: Article): string[] {
  const overview = chapterPlan.find(chapter => chapter.overview === entry.path)
  return [...new Set([entry.subject, ...(overview?.subjects ?? [])])]
}

/** Include every published proposal once, regardless of research PR merge order. */
export function buildBlueprint<Entry extends { path: string, subject?: string, proposal?: string | null }>(entries: Entry[]) {
  const available = new Map(entries.filter(entry => entry.proposal || entry.path.startsWith('/blueprint/'))
    .map(entry => [entry.path, entry]))
  const chapters = chapterPlan.map(({ id, title, overview, items }) => ({
    id, title,
    overviewPath: available.has(overview) ? overview : null,
    entries: [overview, ...items].flatMap(item => {
      const path = typeof item === 'string' ? item : item.path
      const entry = available.get(path)
      if (!entry) return []
      available.delete(path)
      return [entry]
    }),
  }))
  const fallback = { id: 'further-proposals', title: 'Further proposals', overviewPath: null, entries: [] as Entry[] }
  for (const entry of [...available.values()].sort((first, second) => first.path.localeCompare(second.path))) {
    const index = chapterPlan.findIndex(chapter => chapter.subjects.some(subject => subject === entry.subject))
    const destination = chapters[index] ?? fallback
    destination.entries.push(entry)
  }
  return [...chapters, fallback].filter(chapter => chapter.entries.length)
}
