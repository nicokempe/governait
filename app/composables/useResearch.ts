/** Lightweight metadata shared by the search dialog and the section pages. */
export function useResearch() {
  return useAsyncData('research', () => queryCollection('entries')
    .select('title', 'subject', 'path', 'summary', 'description', 'date', 'sources', 'proposal')
    .order('date', 'DESC').order('path', 'ASC').all(), { default: () => [] })
}
