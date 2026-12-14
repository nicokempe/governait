import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const output = path => readFileSync('.output/public/' + path, 'utf8')
const { entries, sections } = JSON.parse(output('research.json'))
const sitemap = output('sitemap.xml')
const robots = output('robots.txt')
const origin = new URL(robots.match(/Sitemap: (https:\/\/\S+)/)?.[1]).origin
const files = readdirSync('content', { recursive: true }).filter(file => file.endsWith('.md'))
assert.deepEqual(entries.map(entry => entry.path).sort(), files.map(file => '/' + file.replaceAll('\\', '/').slice(0, -3)).sort())
assert.match(robots, /\/sitemap\.xml/)
assert.ok(output('social.png').length > 100)
const routes = ['/', '/method', ...Object.keys(sections).map(section => '/' + section), ...entries.map(entry => entry.path)]
for (const path of routes) {
  const html = output(path === '/' ? 'index.html' : path.slice(1) + '/index.html')
  assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'), 'Canonical missing for ' + path)
  assert.ok(sitemap.includes('<loc>' + origin + path + '</loc>'), 'Sitemap missing ' + path)
  assert.equal(html.match(/<h1(?: |>|\n)/g)?.length, 1, 'Expected one page title at ' + path)
  assert.ok(html.includes('name="description"') && html.includes('property="og:image"'), 'Missing metadata for ' + path)
  const entry = entries.find(item => item.path === path)
  if (!entry) continue
  assert.ok(html.includes('"@type":"Article"'), 'Missing schema for ' + path)
  assert.ok(html.includes('cannot guarantee accuracy'), 'Missing disclosure at ' + path)
  for (const [index] of entry.sources.entries()) {
    const anchor = 'source-' + (index + 1)
    assert.ok(html.includes('id="' + anchor + '"') && html.includes('href="#' + anchor + '"'), path + ' missing ' + anchor)
  }
  for (const row of entry.chart?.rows ?? []) {
    assert.ok(html.includes(row.label.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')), 'Missing chart label at ' + path)
  }
}
console.log('Verified ' + routes.length + ' rendered pages, research index, metadata, sources and chart labels.')
