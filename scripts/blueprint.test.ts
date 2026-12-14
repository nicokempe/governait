import test from 'node:test'
import assert from 'node:assert/strict'
import { buildBlueprint, investigations } from '../shared/investigations.ts'

test('the reading order follows chapters even when research lands separately', () => {
  const purpose = { path: '/blueprint/purpose-of-the-state' }
  const attendance = { path: '/questions/parliamentary-attendance', proposal: 'Trial' }
  const election = { path: '/blueprint/election-promises', proposal: 'Pledge' }
  const entries = [attendance, { path: '/atlas/other' }, purpose]
  assert.deepEqual(buildBlueprint(entries).map(chapter => chapter.entries), [[purpose], [attendance]])
  assert.deepEqual(buildBlueprint([election, ...entries]).map(chapter => chapter.entries), [[purpose, election], [attendance]])
})

test('new Markdown from any collection is discoverable without a navigation edit', () => {
  const page = { path: '/blueprint/unlisted' }
  const proposal = { path: '/questions/unlisted', proposal: 'Example' }
  const chapters = buildBlueprint([proposal, page, { path: '/atlas/fact' }])
  assert.deepEqual(chapters.flatMap(chapter => chapter.entries), [page, proposal])
  assert.deepEqual(buildBlueprint([{ path: '/atlas/fact' }]), [])
})

test('every curated investigation has a unique identifier and an unambiguous destination', () => {
  assert.equal(new Set(investigations.map(issue => issue.id)).size, investigations.length)
  assert.equal(new Set(investigations.map(issue => issue.path)).size, investigations.length)
})
