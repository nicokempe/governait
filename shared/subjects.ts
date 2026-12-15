/** Stable ids for navigation, validation and the public index. Labels live in i18n/locales. */
export const subjects = [
  { id: 'constitution-democracy', group: 'power' },
  { id: 'public-administration-integrity', group: 'power' },
  { id: 'justice-public-safety', group: 'power' },
  { id: 'public-finance-taxation', group: 'economy' },
  { id: 'markets-money', group: 'economy' },
  { id: 'work-enterprise', group: 'economy' },
  { id: 'families-migration-protection', group: 'society' },
  { id: 'health-care', group: 'society' },
  { id: 'education-research', group: 'society' },
  { id: 'culture-media-civil-society', group: 'society' },
  { id: 'housing-infrastructure-mobility', group: 'systems' },
  { id: 'energy-climate-resources', group: 'systems' },
  { id: 'foreign-affairs-defence-resilience', group: 'systems' },
] as const

export const sections = { atlas: 'atlas', questions: 'questions', blueprint: 'blueprint' } as const
