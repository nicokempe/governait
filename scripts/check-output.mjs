import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { parse } from 'yaml'
import { investigations } from '../shared/investigations.ts'
import { contentPath, dataIndex, publicPath } from '../shared/paths.ts'
import { subjects as subjectPlan } from '../shared/subjects.ts'

const locales = ['en', 'de']
const output = path => readFileSync('.output/public/' + path, 'utf8')
const robots = output('robots.txt')
const sitemapUrl = new URL(robots.match(/Sitemap: (https:\/\/\S+)/)?.[1])
const { origin } = sitemapUrl
const files = readdirSync('content', { recursive: true }).filter(file => file.endsWith('.md'))
  .map(file => '/' + file.replaceAll('\\', '/').slice(0, -3))
assert.match(sitemapUrl.pathname, /^\/sitemap(?:_index)?\.xml$/)
for (const image of ['social.png', 'social-de.png']) assert.ok(output(image).length > 100)

function sitemapUrls(file) {
  const xml = output(file)
  if (xml.includes('<sitemapindex')) {
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].flatMap(([, location]) => {
      const url = new URL(location)
      assert.equal(url.origin, origin, 'Unexpected sitemap origin')
      return sitemapUrls(url.pathname.slice(1))
    })
  }
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, item]) => {
    const url = new URL(item.match(/<loc>([^<]+)<\/loc>/)?.[1])
    checkAlternates(linkAttributes(item.matchAll(/<xhtml:link\b[^>]*>/g)), url.pathname, file)
    return url.href
  })
}
const sitemap = new Set(sitemapUrls(sitemapUrl.pathname.slice(1)))

for (const name of ['research', 'correction']) {
  const form = parse(readFileSync('.github/ISSUE_TEMPLATE/' + name + '.yml', 'utf8'))
  const fields = form.body.filter(field => field.type !== 'markdown')
  assert.ok(form.name && form.description && fields.some(field => field.validations?.required), name)
  assert.ok(fields.every(field => field.id && field.attributes.label), name)
  assert.equal(new Set(fields.map(field => field.id)).size, fields.length, name)
  if (name === 'correction') assert.ok(fields.some(field => field.id === 'page'))
}

function checkIndex(index, messages) {
  const { entries, sections, subjects, blueprint, investigations: publicQuestions, locale } = index
  const paths = entries.map(entry => entry.path).sort()
  assert.deepEqual(paths, files.filter(path => publicPath(contentPath(path), locale) === path).sort())
  assert.deepEqual(sections, messages.sections)
  assert.deepEqual(subjects, subjectPlan.map(({ id, group }) => ({ id, group: messages.groups[group], ...messages.topics[id] })))
  for (const entry of entries) {
    for (const link of entry.related) assert.ok(paths.includes(link), 'Broken related link at ' + entry.path + ' to ' + link)
  }
  const order = blueprint.flatMap(chapter => chapter.paths)
  for (const chapter of blueprint) {
    assert.equal(chapter.title, messages.chapters[chapter.id], chapter.id)
    assert.ok(Object.values(messages.groups).includes(chapter.group), 'Missing group for ' + chapter.id)
    if (chapter.overviewPath !== null) assert.equal(chapter.paths[0], chapter.overviewPath, 'Chapter overview must come first')
  }
  const proposed = entries.filter(entry => entry.proposal || contentPath(entry.path).startsWith('/blueprint/'))
  assert.deepEqual([...order].sort(), proposed.map(item => item.path).sort(), 'Each proposal must appear exactly once')
  assert.ok(blueprint.every(chapter => chapter.paths.length), 'Empty Blueprint chapter')
  assert.deepEqual(publicQuestions, investigations.map(issue => ({
    ...issue,
    question: messages.issues['issue' + issue.id],
    path: paths.includes(publicPath(issue.path, locale)) ? publicPath(issue.path, locale) : null,
  })))
  for (const question of publicQuestions) {
    if (!question.path) continue
    assert.ok(order.includes(question.path), 'Missing proposal for #' + question.id)
    assert.equal(entries.find(item => item.path === question.path).subject, question.subject)
  }
  return order
}

function checkSchema(html, path, entry, index, order) {
  const { entries, sections, subjects, blueprint, locale } = index
  const route = contentPath(path)
  const section = route.split('/')[1]
  const scripts = [...html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
  const nodes = scripts.flatMap(([, body]) => {
    const json = JSON.parse(body)
    assert.equal(json['@context'], 'https://schema.org', path)
    return json['@graph'] ?? json
  })
  function unique(type) {
    const matches = nodes.filter(node => [node['@type']].flat().includes(type))
    assert.equal(matches.length, 1, 'Expected one ' + type + ' at ' + path)
    return matches[0]
  }
  const page = unique('WebPage')
  const site = unique('WebSite')
  assert.equal(new URL(page.url).href, origin + path, path)
  assert.equal(site.url, origin + publicPath('/', locale), 'Wrong website URL at ' + path)
  assert.equal(site.inLanguage, locale, 'Wrong schema language at ' + path)
  assert.equal(page.isPartOf['@id'], site['@id'], path)
  if (route !== '/') {
    const trail = unique('BreadcrumbList')
    assert.equal(page.breadcrumb['@id'], trail['@id'], path)
    const paths = entry ? ['/', '/' + section, route] : ['/', route]
    assert.deepEqual(trail.itemListElement.map(item => new URL(item.item).href), paths.map(item => origin + publicPath(item, locale)), path)
  }
  if (entry) {
    const article = unique('Article')
    assert.equal(article.inLanguage, locale, 'Wrong article language at ' + path)
    assert.equal(article.mainEntityOfPage['@id'], page['@id'], path)
    assert.equal(article.url, page.url, path)
    assert.equal(article.headline, entry.title, path)
    assert.equal(article.abstract, entry.summary, path)
    assert.equal(article.dateModified, entry.date, path)
    assert.deepEqual(article.citation, entry.sources.map(source => source.url), path)
    assert.deepEqual(article.articleSection, [
      sections[section].title,
      subjects.find(subject => subject.id === entry.subject).title,
    ], path)
  } else if (route === '/method') {
    assert.equal(unique('AboutPage'), page, path)
  } else if (route === '/' || Object.hasOwn(sections, section)) {
    assert.equal(unique('CollectionPage'), page, path)
    const list = unique('ItemList')
    assert.equal(page.mainEntity['@id'], list['@id'], path)
    const linked = entries.filter(item => route === '/' || item.path.startsWith(path + '/') || (route === '/blueprint' && item.proposal))
    assert.equal(list.numberOfItems, linked.length, path)
    if (route === '/blueprint') {
      assert.deepEqual(list.itemListElement.map(item => item.item), order.map(item => origin + item))
      assert.ok(blueprint.every(chapter => html.includes('id="' + chapter.id + '"')), 'Missing chapter')
      const body = html.split('<main id="main">')[1].split('</main>')[0]
      assert.deepEqual([...body.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)].map(match => match[1]).filter(href => order.includes(href)), order)
    }
    assert.deepEqual(list.itemListElement.map(item => item.item).sort(), linked.map(item => origin + item.path).sort(), path)
    for (const [position, item] of list.itemListElement.entries()) {
      assert.equal(item.position, position + 1, path)
      assert.equal(item.name, linked.find(article => origin + article.path === item.item).title, path)
    }
  }
}

function linkAttributes(matches) {
  return [...matches].map(([tag]) =>
    Object.fromEntries([...tag.matchAll(/\s([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value])))
}

function checkAlternates(links, path, source) {
  for (const code of [...locales, 'x-default']) {
    const expected = origin + publicPath(contentPath(path), code === 'x-default' ? 'en' : code)
    const alternates = links.filter(link => link.rel === 'alternate' && link.hreflang === code)
    assert.deepEqual(alternates.map(link => new URL(link.href).href), [expected], 'Wrong hreflang for ' + code + ' at ' + path + ' in ' + source)
  }
}

function checkMetadata(html, path, locale) {
  const language = html.match(/<html\b[^>]*\slang="([^"]+)"/)?.[1]
  assert.equal(language?.split('-')[0], locale, 'Wrong HTML language at ' + path)
  const links = linkAttributes(html.matchAll(/<link\b[^>]*>/g))
  const canonicals = links.filter(link => link.rel === 'canonical')
  assert.deepEqual(canonicals.map(link => new URL(link.href).href), [origin + path], 'Wrong canonical at ' + path)
  const image = locale === 'de' ? '/social-de.png' : '/social.png'
  assert.ok(html.includes('property="og:image" content="' + origin + image + '"'), 'Wrong preview for ' + path)
  checkAlternates(links, path, 'HTML')
  assert.ok(sitemap.has(origin + path), 'Sitemap missing ' + path)
  assert.equal(html.match(/<h1(?: |>|\n)/g)?.length, 1, 'Expected one page title at ' + path)
  assert.ok(html.includes('name="description"') && html.includes('property="og:image"'), 'Missing metadata for ' + path)
}

function checkLinks(html, path, locale, anchors) {
  const links = linkAttributes(html.matchAll(/<a\b[^>]*>/g))
  assert.ok(links.some(link => link.href === dataIndex(locale)), 'Missing research index at ' + path)
  for (const code of locales) {
    const languageSwitch = links.find(link => link.hreflang === code)
    assert.equal(languageSwitch?.href, publicPath(contentPath(path), code), 'Wrong language switch for ' + code + ' at ' + path)
  }
  for (const { href, hreflang } of links) {
    if (!href) continue
    const target = new URL(href, origin + path)
    if (target.origin !== origin || target.pathname === dataIndex(locale)) continue
    if (hreflang && locales.includes(hreflang) && href === publicPath(contentPath(path), hreflang)) continue
    assert.ok(anchors.has(target.pathname), 'Broken or wrong-language link at ' + path + ' to ' + href)
    if (target.hash) {
      const fragment = decodeURIComponent(target.hash.slice(1))
      assert.ok(anchors.get(target.pathname).has(fragment), 'Broken anchor at ' + path + ' to ' + href)
    }
  }
}

function checkContent(html, path, ids, index, order, messages) {
  const route = contentPath(path)
  const entry = index.entries.find(item => item.path === path)
  checkSchema(html, path, entry, index, order)
  assert.ok(html.includes('/issues/new?template=research.yml'), 'Missing question form at ' + path)
  if (route === '/atlas' || route === '/blueprint') {
    for (const issue of investigations) {
      assert.ok(html.includes('/issues/' + issue.id + '"'), 'Missing issue #' + issue.id + ' on ' + path)
      if (route === '/blueprint') assert.ok(ids.has('issue-' + issue.id), 'Missing issue target #' + issue.id)
    }
  }
  if (route === '/atlas') {
    for (const article of index.entries) {
      assert.equal(article.subjects[0], article.subject, 'Primary subject must come first')
      for (const subject of article.subjects) {
        const area = html.split('id="' + subject + '"')[1]?.split('</section>')[0]
        assert.ok(area?.includes('href="' + article.path + '"'), 'Missing Atlas link for ' + subject + ' to ' + article.path)
      }
    }
  }
  if (!entry) return
  const position = order.indexOf(path)
  if (position >= 0) {
    const sequence = html.split('aria-label="' + messages.guide.order + '"')[1]?.split('</nav>')[0]
    assert.ok(sequence, 'Missing Blueprint navigation on ' + path)
    for (const neighbour of [order[position - 1], order[position + 1]]) {
      if (neighbour) assert.ok(sequence.includes('href="' + neighbour + '"'), 'Missing adjacent page at ' + path)
    }
  }
  assert.ok(html.includes('/issues/new?template=correction.yml&amp;page=' + encodeURIComponent(path)), 'Missing correction link for ' + path)
  assert.ok(html.includes(messages.common.notice), 'Missing disclosure at ' + path)
  for (const [number] of entry.sources.entries()) {
    const anchor = 'source-' + (number + 1)
    assert.ok(ids.has(anchor) && html.includes('href="#' + anchor + '"'), path + ' missing ' + anchor)
  }
  for (const row of entry.chart?.rows ?? []) {
    assert.ok(html.includes(row.label.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')), 'Missing chart label at ' + path)
  }
}

for (const locale of locales) {
  const index = JSON.parse(output(dataIndex(locale).slice(1)))
  assert.equal(index.locale, locale)
  const messages = JSON.parse(readFileSync('i18n/locales/' + locale + '.json', 'utf8'))
  const order = checkIndex(index, messages)
  const routes = ['/', '/method', '/lab', ...Object.keys(index.sections).map(section => '/' + section)]
    .map(route => publicPath(route, locale)).concat(index.entries.map(entry => entry.path))
  const anchors = new Map()
  const pages = new Map()
  for (const path of routes) {
    const html = output(path === '/' ? 'index.html' : path.slice(1) + '/index.html')
    const ids = [...html.matchAll(/<[^>]+\sid="([^"]+)"/g)].map(match => match[1])
    assert.equal(new Set(ids).size, ids.length, 'Duplicate ID at ' + path)
    anchors.set(path, new Set(ids))
    pages.set(path, html)
  }
  for (const [path, html] of pages) {
    checkMetadata(html, path, locale)
    checkLinks(html, path, locale, anchors)
    checkContent(html, path, anchors.get(path), index, order, messages)
  }
  console.log('Verified ' + routes.length + ' ' + locale + ' pages, research index, metadata, JSON-LD, links, sources and chart labels.')
}
