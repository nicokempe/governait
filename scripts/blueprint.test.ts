import test from 'node:test'
import assert from 'node:assert/strict'
import { articleSubjects, buildBlueprint, chapterPlan, investigations } from '../shared/investigations.ts'
import { subjects } from '../shared/subjects.ts'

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

test('all policy areas route into one chapter by default, with curated rules taking priority', () => {
  const assignments = chapterPlan.flatMap(chapter => chapter.subjects)
  assert.deepEqual(assignments.sort(), subjects.map(subject => subject.id).sort())
  assert.equal(new Set(chapterPlan.map(chapter => chapter.id)).size, chapterPlan.length)
  const paths = chapterPlan.flatMap(chapter => [chapter.overview, ...chapter.items.map(item => typeof item === 'string' ? item : item.path)])
  assert.equal(new Set(paths).size, paths.length)
  const pay = { path: '/blueprint/parliamentary-pay', subject: 'public-administration-integrity' }
  const access = { path: '/questions/clinic', subject: 'health-care', proposal: 'Trial' }
  const floor = { path: '/blueprint/social-protection', subject: 'families-migration-protection' }
  const before = buildBlueprint([access, pay])
  assert.deepEqual(before.map(chapter => chapter.id), ['representation', 'protection'])
  assert.ok(before.every(chapter => chapter.overviewPath === null))
  const after = buildBlueprint([access, pay, floor])
  assert.equal(after[1]?.overviewPath, floor.path)
  assert.deepEqual(after[1]?.entries, [floor, access])
  assert.deepEqual(buildBlueprint([floor, pay, access]), after)
})

test('overviews reach all their subjects without broadening individual rules', () => {
  const school = { subject: 'education-research', path: '/questions/school-funding' }
  const overview = { ...school, path: '/blueprint/learning-and-culture' }
  assert.deepEqual(articleSubjects(school), [school.subject])
  assert.deepEqual(articleSubjects(overview), [school.subject, 'culture-media-civil-society'])
  assert.deepEqual(articleSubjects({ path: '/blueprint/parliamentary-system', subject: 'constitution-democracy' }), ['constitution-democracy'])
})
