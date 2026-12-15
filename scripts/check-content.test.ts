import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stringify } from 'yaml'
import { checkContent } from './check-content.ts'

const article = {
  title: 'What does a permit cost?',
  description: 'A comparison of two municipalities.',
  subject: 'public-finance-taxation',
  date: '2026-12-14',
  summary: 'The application fee depends on the municipality.',
  related: [],
  sources: [{ title: 'Fees', publisher: 'Council', url: 'https://example.org/fees', locator: 'Table 1' }],
}
const body = 'Residents pay a fee. [1](#source-1)'
const chart = {
  title: 'Fees', unit: '€', note: 'One fee per application.',
  rows: [{ label: 'East', value: 10 }, { label: 'West', value: 15 }],
}
const germanArticle = {
  ...article,
  title: 'Wie viel kostet eine Genehmigung?',
  description: 'Zwei Kommunen im Vergleich.',
  summary: 'Die Antragsgebühr hängt von der Kommune ab.',
  sources: [{ ...article.sources[0], locator: 'Tabelle 1' }],
}
const germanBody = 'Einwohner zahlen eine Gebühr. [1](#source-1)'
const germanChart = {
  title: 'Gebühren', unit: '€', note: 'Eine Gebühr je Antrag.',
  rows: [{ label: 'Ost', value: 10 }, { label: 'West', value: 15 }],
}

function page(fields: Record<string, unknown>, markdown: string): string {
  return `---\n${stringify(fields)}---\n\n${markdown}`
}

function validate(fields: Record<string, unknown> = {}, markdown = body, translation: Record<string, unknown> = {}, translatedBody = germanBody): string {
  return checkContent(new Map([
    ['atlas/fees.md', page({ ...article, ...fields }, markdown)],
    ['de/atlas/fees.md', page({ ...germanArticle, ...translation }, translatedBody)],
  ])).join('\n')
}

test('supports optional proposals, euro amounts other than percentages and real source links', () => {
  assert.equal(validate({ chart, proposal: 'Reduce the fee.' }, body, { chart: germanChart, proposal: 'Gebühr senken.' }), '')
  assert.match(validate({}, '`[1](#source-1)`'), /Missing citation/)
  assert.match(validate({}, '[1](#source-2)'), /Invalid citation/)
  assert.match(validate({}, '[2](#source-1)'), /Invalid citation/)
})

test('checks frontmatter, dates, subject IDs, related articles and nested fields', () => {
  assert.match(validate({ unknown: true }), /frontmatter/)
  assert.match(validate({ date: '2026-02-29' }), /date/)
  assert.match(validate({ subject: 'fake' }), /subject/)
  assert.match(validate({ related: ['/atlas/missing'] }), /Invalid related/)
  assert.match(validate({ related: ['/atlas/fees'] }), /Invalid related/)
  assert.match(validate({ sources: [{ ...article.sources[0], url: 'javascript:example' }] }), /sources.0.url/)
  for (const count of [1, 11]) {
    assert.match(validate({ chart: { ...chart, rows: Array.from({ length: count }, () => ({ ...chart.rows[0] })) } }), /chart.rows/)
  }
  assert.match(validate({ chart: { ...chart, rows: [chart.rows[0], { label: 'West', value: 0 }] } }), /chart.rows.1.value/)
})

test('rejects content outside article sections and duplicate titles', () => {
  const original = page(article, body)
  const errors = checkContent(new Map([
    ['atlas/fees.md', original],
    ['de/atlas/fees.md', page(germanArticle, germanBody)],
    ['questions/prices.md', page({ ...article, title: article.title.toLowerCase() }, body)],
    ['de/questions/prices.md', page({ ...germanArticle, title: 'Preise' }, germanBody)],
    ['unrelated/extra.md', original],
    ['atlas/index.md', original],
    ['de/de/atlas/extra.md', original],
  ]))
  assert.equal(errors.length, 4)
  assert.match(errors.join('\n'), /Duplicate title/)
})

test('requires a translation at the same section and slug in both directions', () => {
  const errors = checkContent(new Map([
    ['atlas/fees.md', page(article, body)],
    ['de/questions/fees.md', page(germanArticle, germanBody)],
  ]))
  assert.match(errors.join('\n'), /de\/atlas\/fees.md: Missing German counterpart/)
  assert.match(errors.join('\n'), /questions\/fees.md: Missing English counterpart/)
})

test('keeps facts, sources, proposal presence and chart data in sync', () => {
  assert.match(validate({ date: '2026-12-13' }), /disagree on date/)
  assert.match(validate({ subject: 'markets-money' }), /disagree on subject/)
  assert.match(validate({ proposal: 'Reduce the fee.' }), /disagree on proposal/)
  assert.match(validate({ chart }), /disagree on chart/)
  assert.match(validate({ chart }, body, { chart: { ...germanChart, unit: 'people' } }), /disagree on chart/)
  assert.match(validate({ chart }, body, { chart: { ...germanChart, rows: germanChart.rows.toReversed() } }), /disagree on chart/)
  for (const change of [{ title: 'Prices' }, { publisher: 'Council II' }, { url: 'https://example.org/new' }]) {
    assert.match(validate({ sources: [{ ...article.sources[0], ...change }] }), /disagree on sources/)
  }
})

test('checks heading levels, repeated citations and untranslated text independently', () => {
  assert.match(validate({}, `## Price\n\n${body}`, {}, `### Preis\n\n${germanBody}`), /disagree on headings/)
  assert.match(validate({}, `${body} [1](#source-1)`), /disagree on citations/)
  for (const field of ['title', 'summary', 'description'] as const) {
    assert.match(validate({}, body, { [field]: article[field] }), new RegExp(`untranslated ${field}`))
  }
  assert.match(validate({}, body, {}, `**${body}**\n\nWeiterer Text.`), /untranslated intro/)
  assert.match(validate({}, body, {}, body), /untranslated body/)
  const copied = 'Waivers apply in some municipalities.'
  assert.match(validate({}, `${body}\n\n${copied}`, {}, `${germanBody}\n\n${copied}`), /untranslated body/)
})

test('translates internal links while keeping canonical related keys', () => {
  const related = ['/questions/prices']
  const files = new Map([
    ['atlas/fees.md', page({ ...article, related }, `${body} [Prices](/questions/prices)`)],
    ['de/atlas/fees.md', page({ ...germanArticle, related }, `${germanBody} [Preise](/de/questions/prices)`)],
    ['questions/prices.md', page({ ...article, title: 'Prices' }, body)],
    ['de/questions/prices.md', page({ ...germanArticle, title: 'Preise' }, germanBody)],
  ])
  assert.deepEqual(checkContent(files), [])
  files.set('de/atlas/fees.md', page(germanArticle, `${germanBody} [Preise](/questions/prices)`))
  const errors = checkContent(files).join('\n')
  assert.match(errors, /Invalid link/)
  assert.match(errors, /disagree on related/)
  assert.match(errors, /disagree on links/)
})

test('rejects blank pages, conflicting headings and embedded component syntax', () => {
  assert.match(validate({}, '  '), /empty/)
  for (const heading of ['# Heading', 'Heading\n======']) {
    assert.match(validate({}, `${body}\n\n${heading}`), /H1/)
  }
  for (const snippet of ['<script>test</script>', '::note\nHello\n::', ':badge[test]', '{{ data }}', '**text**{.class}']) {
    assert.match(validate({}, `${body}\n\n${snippet}`), /MDC/)
  }
})

test('checks link targets after Markdown decoding, including reference definitions', () => {
  for (const link of ['[x](javascript&#58;alert)', '[x][ref]\n\n[ref]: data:text/html,hi', '[x](//example.org)', '![x](file:///file)']) {
    assert.match(validate({}, `${body}\n\n${link}`), /Invalid link/)
  }
})
