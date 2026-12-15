import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { chapterPlan, investigations } from '../shared/investigations.ts'
import { sections, subjects } from '../shared/subjects.ts'

/** Translations can reorder placeholders, but each plural form must keep its own set. */
function messageSignatures(file: string) {
  const signatures = new Map<string, string[][]>()
  function visit(value: unknown, key: string): void {
    if (typeof value === 'string') {
      const forms = value.split('|').map(form => {
        assert.ok(form.trim(), `Empty translation in ${file} for ${key}`)
        return (form.match(/\{[\w-]+\}/g) ?? []).sort()
      })
      signatures.set(key, forms)
      return
    }
    assert.ok(value && typeof value === 'object' && !Array.isArray(value), `Invalid message in ${file} for ${key}`)
    for (const [name, child] of Object.entries(value)) visit(child, key ? key + '.' + name : name)
  }
  visit(JSON.parse(readFileSync(file, 'utf8')), '')
  return signatures
}

for (const directory of ['i18n/locales', 'i18n/locales/lab']) {
  test(directory + ' has matching English and German keys, plural forms and placeholders', () => {
    const english = messageSignatures(directory + '/en.json')
    const german = messageSignatures(directory + '/de.json')
    assert.ok(english.size > 0)
    assert.deepEqual([...german.keys()].sort(), [...english.keys()].sort())
    for (const [key, signatures] of english) assert.deepEqual(german.get(key), signatures, key)
  })
}

test('all dynamic labels have translations in the catalogue', () => {
  const messages = messageSignatures('i18n/locales/en.json')
  const keys = [
    ...Object.keys(sections).flatMap(id => ['sections.' + id + '.title', 'sections.' + id + '.intro']),
    ...subjects.flatMap(({ id, group }) => ['topics.' + id + '.title', 'topics.' + id + '.question', 'groups.' + group]),
    ...chapterPlan.map(chapter => 'chapters.' + chapter.id),
    ...investigations.map(issue => 'issues.issue' + issue.id),
    'chapters.further-proposals',
  ]
  for (const key of keys) assert.ok(messages.has(key), 'Missing translation for ' + key)
})
