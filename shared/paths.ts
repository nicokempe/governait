/** Slugs, relationships and the chapter plan use language-independent paths. */
export function contentPath(path: string): string {
  return path.replace(/^\/de(?=\/|$)/, '').replace(/\/$/, '') || '/'
}

export function publicPath(path: string, locale: string): string {
  return locale === 'de' ? '/de' + (path === '/' ? '' : path) : path
}

export function dataIndex(locale: string): string {
  return publicPath('/research.json', locale)
}
