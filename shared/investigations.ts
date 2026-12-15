import { subjects } from './subjects.ts'

type Subject = typeof subjects[number]['id']
type Investigation = {
  id: number
  subject: Subject
  path: string
}

type Chapter = {
  id: string
  overview: string
  subjects: Subject[]
  items: (string | Investigation)[]
}

/** Overview first, then specific rules. Explicit placements take priority over subject defaults. */
export const chapterPlan: Chapter[] = [
  {
    id: 'foundations', overview: '/blueprint/purpose-of-the-state',
    subjects: ['constitution-democracy'],
    items: [
      { id: 13, subject: 'constitution-democracy', path: '/blueprint/election-promises' },
      { id: 8, subject: 'justice-public-safety', path: '/blueprint/parliamentary-immunity' },
    ],
  },
  {
    id: 'representation', overview: '/blueprint/parliamentary-system',
    subjects: [],
    items: [
      { id: 9, subject: 'constitution-democracy', path: '/blueprint/equal-votes' },
      { id: 6, subject: 'constitution-democracy', path: '/blueprint/parliament-size' },
      { id: 7, subject: 'public-administration-integrity', path: '/blueprint/parliamentary-pay' },
      { id: 10, subject: 'constitution-democracy', path: '/questions/parliamentary-attendance' },
    ],
  },
  {
    id: 'administration', overview: '/blueprint/public-services',
    subjects: ['public-administration-integrity'], items: [],
  },
  {
    id: 'justice', overview: '/blueprint/justice-and-safety',
    subjects: ['justice-public-safety'], items: [],
  },
  {
    id: 'public-finance', overview: '/blueprint/revenue-and-budget',
    subjects: ['public-finance-taxation'],
    items: [
      { id: 4, subject: 'public-finance-taxation', path: '/blueprint/spending-review' },
      '/atlas/every-100-euros',
    ],
  },
  {
    id: 'economy', overview: '/blueprint/economic-model',
    subjects: ['markets-money', 'work-enterprise'],
    items: [
      { id: 3, subject: 'markets-money', path: '/blueprint/motorway-concessions' },
    ],
  },
  {
    id: 'protection', overview: '/blueprint/social-protection',
    subjects: ['families-migration-protection', 'health-care'], items: [],
  },
  {
    id: 'learning', overview: '/blueprint/learning-and-culture',
    subjects: ['education-research', 'culture-media-civil-society'], items: ['/questions/school-funding'],
  },
  {
    id: 'delivery', overview: '/blueprint/land-energy-and-water',
    subjects: ['housing-infrastructure-mobility', 'energy-climate-resources'],
    items: [
      { id: 5, subject: 'housing-infrastructure-mobility', path: '/blueprint/project-forecasts' },
    ],
  },
  {
    id: 'international', overview: '/blueprint/international-cooperation',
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
  const chapters = chapterPlan.map(({ id, overview, items, subjects: areas }) => ({
    id,
    group: subjects.find(subject => subject.id === (areas[0] ?? 'constitution-democracy'))?.group ?? 'power',
    overviewPath: available.has(overview) ? overview : null,
    entries: [overview, ...items].flatMap(item => {
      const path = typeof item === 'string' ? item : item.path
      const entry = available.get(path)
      if (!entry) return []
      available.delete(path)
      return [entry]
    }),
  }))
  const fallback = { id: 'further-proposals', group: 'systems', overviewPath: null, entries: [] as Entry[] }
  for (const entry of [...available.values()].sort((first, second) => first.path.localeCompare(second.path))) {
    const index = chapterPlan.findIndex(chapter => chapter.subjects.some(subject => subject === entry.subject))
    const destination = chapters[index] ?? fallback
    destination.entries.push(entry)
  }
  return [...chapters, fallback].filter(chapter => chapter.entries.length)
}
