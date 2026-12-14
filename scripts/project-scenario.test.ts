import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compareBids } from '../app/utils/projectScenario.ts'

test('the two extreme probabilities recover the two possible outcomes', () => {
  assert.deepEqual(compareBids(0, 14), { expectedCost: 5, expectedYears: 1, breakEvenPercent: 20 })
  assert.deepEqual(compareBids(100, 14), { expectedCost: 50, expectedYears: 5, breakEvenPercent: 20 })
})

test('expected cost and expected delivery time can favour different bids', () => {
  assert.deepEqual(compareBids(20, 14), { expectedCost: 14, expectedYears: 1.8, breakEvenPercent: 20 })
  const comparison = compareBids(21, 14)
  assert.ok(comparison.expectedCost > 14 && comparison.expectedYears < 2)
  assert.equal(compareBids(25, 14).expectedYears, 2)
})

test('the cost threshold moves with the fixed bid', () => {
  for (const price of [6, 12, 14, 23, 49]) {
    const { breakEvenPercent } = compareBids(30, price)
    assert.ok(Math.abs(compareBids(breakEvenPercent, price).expectedCost - price) < 1e-10)
  }
})
