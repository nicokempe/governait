import { contentPath } from '#shared/paths'

/** One shared query per locale. Normalize paths before joining the chapter plan and related articles. */
export function useResearch() {
  const { locale } = useI18n()
  const language = locale.value
  return useAsyncData('research-' + language, async () => {
    const rows = await queryCollection('entries')
      .where('path', language === 'de' ? 'LIKE' : 'NOT LIKE', '/de/%')
      .select('title', 'subject', 'path', 'summary', 'description', 'date', 'sources', 'proposal')
      .order('date', 'DESC').order('path', 'ASC').all()
    return rows.map(row => ({ ...row, path: contentPath(row.path) }))
  }, { default: () => [] })
}
