/** Stable subject ids shared by navigation, validation and the public index. */
export const subjects = [
  { id: 'constitution-democracy', title: 'Constitution & Democracy', group: 'Power & rights', question: 'Where should a referendum end and a constitutional guarantee begin?' },
  { id: 'public-administration-integrity', title: 'Public Administration & Integrity', group: 'Power & rights', question: 'Which steps could disappear from an ID renewal?' },
  { id: 'justice-public-safety', title: 'Justice & Public Safety', group: 'Power & rights', question: 'How should we measure the success of a prison sentence?' },
  { id: 'public-finance-taxation', title: 'Public Finance & Taxation', group: 'Money & work', question: 'Which taxes could Germany combine, and who would pay more?' },
  { id: 'markets-money', title: 'Markets & Money', group: 'Money & work', question: 'When should prices, public planning or a mix of both guide investment?' },
  { id: 'work-enterprise', title: 'Work & Enterprise', group: 'Money & work', question: 'Who should bear the risk when demand for work falls?' },
  { id: 'families-migration-protection', title: 'Families, Migration & Social Protection', group: 'People & society', question: 'What keeps people from having the children they want?' },
  { id: 'health-care', title: 'Health & Care', group: 'People & society', question: 'Who pays for care when family support is unavailable?' },
  { id: 'education-research', title: 'Education & Research', group: 'People & society', question: 'When should pupils choose different school paths?' },
  { id: 'culture-media-civil-society', title: 'Culture, Media & Civil Society', group: 'People & society', question: 'How can public media stay independent of the people funding them?' },
  { id: 'housing-infrastructure-mobility', title: 'Housing, Infrastructure & Mobility', group: 'Shared systems & international affairs', question: 'Who pays for maintenance after a construction grant expires?' },
  { id: 'energy-climate-resources', title: 'Energy, Climate & Resources', group: 'Shared systems & international affairs', question: 'How should scarce water be shared in a drought?' },
  { id: 'foreign-affairs-defence-resilience', title: 'Foreign Affairs, Defence & Resilience', group: 'Shared systems & international affairs', question: 'Who should contribute to national resilience, and on what terms?' },
] as const

export const sections = {
  atlas: { title: 'Atlas', intro: 'Follow the people, money and institutions that keep Germany running.' },
  questions: { title: 'Questions', intro: 'Compare policy choices, examine the evidence and challenge the obvious answer.' },
  blueprint: { title: 'Blueprint', intro: 'Our evolving proposal for Germany. Each reform must fit the same constitution, institutions and budget.' },
} as const
