import { buildBlueprint } from '#shared/investigations'
import type { EntriesCollectionItem } from '@nuxt/content'

type ListedEntry = Pick<EntriesCollectionItem, 'path' | 'title' | 'proposal' | 'subject'>

function breadcrumbs(...items: { name: string, item: string }[]) {
  return defineBreadcrumb({ itemListElement: [{ name: 'Home', item: '/' }, ...items] })
}

/** Reuse the page's awaited research query, including the linked proposals on the Blueprint. */
function useCollectionSchema(path: string): void {
  const { data } = useNuxtData<ListedEntry[]>('research')
  const entries = data.value ?? []
  const current = path === '/blueprint'
    ? buildBlueprint(entries).flatMap(chapter => chapter.entries)
    : entries.filter(entry => path === '/' || entry.path.startsWith(path + '/'))

  const section = sectionFor(path)
  const listId = new URL(path + '#entries', useSiteConfig().url).href
  useSchemaOrg([
    defineWebPage({ '@type': 'CollectionPage', mainEntity: { '@id': listId } }),
    defineItemList({
      '@id': listId,
      numberOfItems: current.length,
      itemListElement: current.map(entry => ({ name: entry.title, item: entry.path })),
    }),
    ...(section ? [breadcrumbs({ name: section.title, item: path })] : []),
  ])
}

export function useHomeSchema(): void {
  useCollectionSchema('/')
}

export function useSectionSchema(key: string): void {
  useCollectionSchema('/' + key)
}

export function useEntrySchema(entry: EntriesCollectionItem): void {
  const section = sectionFor(entry.path)
  if (!section) return

  useSchemaOrg([
    defineArticle({
      headline: entry.title,
      description: entry.description,
      abstract: entry.summary,
      articleSection: [section.title, subjectTitle(entry.subject)],
      url: new URL(entry.path, useSiteConfig().url).href,
      dateModified: entry.date,
      citation: entry.sources.map(source => source.url),
    }),
    breadcrumbs(
      { name: section.title, item: '/' + entry.path.split('/')[1] },
      { name: entry.title, item: entry.path },
    ),
  ])
}

export function useMethodSchema(): void {
  useSchemaOrg([
    defineWebPage({ '@type': 'AboutPage' }),
    breadcrumbs({ name: 'Method', item: '/method' }),
  ])
}
