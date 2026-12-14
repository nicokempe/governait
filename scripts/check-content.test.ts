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

function validate(fields: Record<string, unknown> = {}, markdown = body): string {
  const page = `---\n${stringify({ ...article, ...fields })}---\n\n${markdown}`
  return checkContent(new Map([['atlas/fees.md', page]])).join('\n')
}

test('supports optional proposals, euro amounts other than percentages and real source links', () => {
  assert.equal(validate({ chart, proposal: 'Reduce the fee.' }), '')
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
  const page = `---\n${stringify(article)}---\n${body}`
  const errors = checkContent(new Map([
    ['atlas/fees.md', page],
    ['questions/prices.md', page.toLowerCase()],
    ['unrelated/extra.md', page],
    ['atlas/index.md', page],
  ]))
  assert.equal(errors.length, 3)
  assert.match(errors.join('\n'), /Duplicate title/)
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
