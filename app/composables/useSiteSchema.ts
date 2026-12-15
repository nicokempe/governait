import { buildBlueprint } from '#shared/investigations'
import type { EntriesCollectionItem } from '@nuxt/content'

type ListedEntry = Pick<EntriesCollectionItem, 'path' | 'title' | 'proposal' | 'subject'>

function breadcrumbs(...items: { name: string, item: string }[]) {
  const { t } = useI18n()
  const localePath = useLocalePath()
  return defineBreadcrumb({ itemListElement: [{ name: t('common.home'), item: localePath('/') }, ...items] })
}

/** Reuse the page's awaited research query, including the linked proposals on the Blueprint. */
function useCollectionSchema(path: string): void {
  const { t, locale } = useI18n()
  const localePath = useLocalePath()
  const { data } = useNuxtData<ListedEntry[]>('research-' + locale.value)
  const entries = data.value ?? []
  const current = path === '/blueprint'
    ? buildBlueprint(entries).flatMap(chapter => chapter.entries)
    : entries.filter(entry => path === '/' || entry.path.startsWith(path + '/'))

  const section = sectionFor(path)
  const listId = new URL(localePath(path) + '#entries', useSiteConfig().url).href
  useSchemaOrg([
    defineWebPage({ '@type': 'CollectionPage', mainEntity: { '@id': listId } }),
    defineItemList({
      '@id': listId,
      numberOfItems: current.length,
      itemListElement: current.map(entry => ({ name: entry.title, item: localePath(entry.path) })),
    }),
    ...(section ? [breadcrumbs({ name: t('sections.' + section + '.title'), item: localePath(path) })] : []),
  ])
}

export function useHomeSchema(): void {
  useCollectionSchema('/')
}

export function useSectionSchema(key: string): void {
  useCollectionSchema('/' + key)
}

export function useEntrySchema(entry: EntriesCollectionItem): void {
  const { t } = useI18n()
  const localePath = useLocalePath()
  const section = sectionFor(entry.path)
  if (!section) return

  useSchemaOrg([
    defineArticle({
      headline: entry.title,
      description: entry.description,
      abstract: entry.summary,
      articleSection: [t('sections.' + section + '.title'), t('topics.' + entry.subject + '.title')],
      url: new URL(entry.path, useSiteConfig().url).href,
      dateModified: entry.date,
      citation: entry.sources.map(source => source.url),
    }),
    breadcrumbs(
      { name: t('sections.' + section + '.title'), item: localePath('/' + section) },
      { name: entry.title, item: entry.path },
    ),
  ])
}

export function useMethodSchema(): void {
  const { t } = useI18n()
  const localePath = useLocalePath()
  useSchemaOrg([
    defineWebPage({ '@type': 'AboutPage' }),
    breadcrumbs({ name: t('method.name'), item: localePath('/method') }),
  ])
}
