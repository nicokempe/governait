import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { parse } from 'yaml'
import { investigations } from '../shared/investigations.ts'

const output = path => readFileSync('.output/public/' + path, 'utf8')
const { entries, sections, subjects, blueprint, investigations: publicQuestions } = JSON.parse(output('research.json'))
const order = blueprint.flatMap(chapter => chapter.paths)
for (const chapter of blueprint) {
  if (chapter.overviewPath !== null) assert.equal(chapter.paths[0], chapter.overviewPath, 'Chapter overview must come first')
}
const proposed = entries.filter(entry => entry.proposal || entry.path.startsWith('/blueprint/'))
assert.deepEqual([...order].sort(), proposed.map(item => item.path).sort(), 'Each proposal must appear exactly once')
assert.ok(blueprint.every(chapter => chapter.paths.length), 'Empty Blueprint chapter')
assert.deepEqual(publicQuestions, investigations.map(issue => ({
  ...issue, path: entries.find(entry => entry.path === issue.path)?.path ?? null,
})))
for (const question of publicQuestions) {
  if (!question.path) continue
  assert.ok(order.includes(question.path), 'Missing proposal for #' + question.id)
  assert.equal(entries.find(item => item.path === question.path).subject, question.subject)
}
const sitemap = output('sitemap.xml')
const robots = output('robots.txt')
const origin = new URL(robots.match(/Sitemap: (https:\/\/\S+)/)?.[1]).origin
const files = readdirSync('content', { recursive: true }).filter(file => file.endsWith('.md'))
assert.deepEqual(entries.map(entry => entry.path).sort(), files.map(file => '/' + file.replaceAll('\\', '/').slice(0, -3)).sort())
assert.match(robots, /\/sitemap\.xml/)
assert.ok(output('social.png').length > 100)

for (const name of ['research', 'correction']) {
  const form = parse(readFileSync('.github/ISSUE_TEMPLATE/' + name + '.yml', 'utf8'))
  const fields = form.body.filter(field => field.type !== 'markdown')
  assert.ok(form.name && form.description && fields.some(field => field.validations?.required), name)
  assert.ok(fields.every(field => field.id && field.attributes.label), name)
  assert.equal(new Set(fields.map(field => field.id)).size, fields.length, name)
  if (name === 'correction') assert.ok(fields.some(field => field.id === 'page'))
}

function checkSchema(html, path, entry) {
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
  assert.equal(page.url, origin + path, path)
  assert.equal(page.isPartOf['@id'], unique('WebSite')['@id'], path)
  if (path !== '/') {
    const trail = unique('BreadcrumbList')
    assert.equal(page.breadcrumb['@id'], trail['@id'], path)
    const paths = entry ? ['/', '/' + path.split('/')[1], path] : ['/', path]
    assert.deepEqual(trail.itemListElement.map(item => new URL(item.item).href), paths.map(route => origin + route), path)
  }
  if (entry) {
    const article = unique('Article')
    assert.equal(article.mainEntityOfPage['@id'], page['@id'], path)
    assert.equal(article.url, page.url, path)
    assert.equal(article.abstract, entry.summary, path)
    assert.equal(article.dateModified, entry.date, path)
    assert.deepEqual(article.citation, entry.sources.map(source => source.url), path)
    assert.deepEqual(article.articleSection, [
      sections[path.split('/')[1]].title,
      subjects.find(subject => subject.id === entry.subject).title,
    ], path)
  } else if (path === '/method') {
    assert.equal(unique('AboutPage'), page, path)
  } else if (path === '/' || Object.hasOwn(sections, path.slice(1))) {
    assert.equal(unique('CollectionPage'), page, path)
    const list = unique('ItemList')
    assert.equal(page.mainEntity['@id'], list['@id'], path)
    const linked = entries.filter(item => path === '/' || item.path.startsWith(path + '/') || (path === '/blueprint' && item.proposal))
    assert.equal(list.numberOfItems, linked.length, path)
    if (path === '/blueprint') {
      assert.deepEqual(list.itemListElement.map(item => item.item), order.map(route => origin + route))
      assert.ok(blueprint.every(chapter => html.includes('id="' + chapter.id + '"')), 'Missing chapter')
      const body = html.split('<main id="main">')[1].split('</main>')[0]
      assert.deepEqual([...body.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)].map(match => match[1]).filter(href => order.includes(href)), order)
    }
    assert.deepEqual(list.itemListElement.map(item => item.item).sort(), linked.map(item => origin + item.path).sort(), path)
    for (const [index, item] of list.itemListElement.entries()) {
      assert.equal(item.position, index + 1, path)
      assert.equal(item.name, linked.find(article => origin + article.path === item.item).title, path)
    }
  }
}

const routes = ['/', '/method', '/lab', ...Object.keys(sections).map(section => '/' + section), ...entries.map(entry => entry.path)]
for (const path of routes) {
  const html = output(path === '/' ? 'index.html' : path.slice(1) + '/index.html')
  assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'), 'Canonical missing for ' + path)
  assert.ok(sitemap.includes('<loc>' + origin + path + '</loc>'), 'Sitemap missing ' + path)
  assert.equal(html.match(/<h1(?: |>|\n)/g)?.length, 1, 'Expected one page title at ' + path)
  assert.ok(html.includes('name="description"') && html.includes('property="og:image"'), 'Missing metadata for ' + path)
  const entry = entries.find(item => item.path === path)
  checkSchema(html, path, entry)
  const ids = [...html.matchAll(/<[^>]+\sid="([^"]+)"/g)].map(match => match[1])
  assert.equal(new Set(ids).size, ids.length, 'Duplicate ID at ' + path)
  for (const [, target] of html.matchAll(/<a [^>]*href="#([^"]+)"/g)) {
    assert.ok(ids.includes(decodeURIComponent(target)), 'Broken anchor at ' + path + '#' + target)
  }
  assert.ok(html.includes('/issues/new?template=research.yml'), 'Missing question form at ' + path)
  if (path === '/atlas' || path === '/blueprint') {
    for (const issue of investigations) {
      assert.ok(html.includes('/issues/' + issue.id + '"'), 'Missing issue #' + issue.id + ' on ' + path)
      if (path === '/blueprint') assert.ok(ids.includes('issue-' + issue.id), 'Missing issue target #' + issue.id)
    }
  }
  if (path === '/atlas') {
    for (const article of entries) {
      assert.equal(article.subjects[0], article.subject, 'Primary subject must come first')
      for (const subject of article.subjects) {
        const area = html.split('id="' + subject + '"')[1]?.split('</section>')[0]
        assert.ok(area?.includes('href="' + article.path + '"'), 'Missing Atlas link for ' + subject + ' to ' + article.path)
      }
    }
  }
  if (!entry) continue
  const position = order.indexOf(path)
  if (position >= 0) {
    const sequence = html.match(/<nav [^>]*aria-label="Blueprint reading order"[^>]*>([\s\S]*?)<\/nav>/)?.[1]
    assert.ok(sequence, 'Missing Blueprint navigation on ' + path)
    for (const neighbour of [order[position - 1], order[position + 1]]) {
      if (neighbour) assert.ok(sequence.includes('href="' + neighbour + '"'), 'Missing adjacent page at ' + path)
    }
  }
  assert.ok(html.includes('/issues/new?template=correction.yml&amp;page=' + encodeURIComponent(path)), 'Missing correction link for ' + path)
  assert.ok(html.includes('cannot guarantee accuracy'), 'Missing disclosure at ' + path)
  for (const [index] of entry.sources.entries()) {
    const anchor = 'source-' + (index + 1)
    assert.ok(html.includes('id="' + anchor + '"') && html.includes('href="#' + anchor + '"'), path + ' missing ' + anchor)
  }
  for (const row of entry.chart?.rows ?? []) {
    assert.ok(html.includes(row.label.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')), 'Missing chart label at ' + path)
  }
}
console.log('Verified ' + routes.length + ' rendered pages, research index, metadata, JSON-LD, sources and chart labels.')
