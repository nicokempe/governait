/** Illustrative project costs in millions of euros and delivery times in years. */
export const projectBids = {
  onPlan: { cost: 5, years: 1 },
  overrun: { cost: 50, years: 5 },
  fixedYears: 2,
} as const

/** Compare two mutually exclusive outcomes for A against a fixed benchmark B. */
export function compareBids(overrunPercent: number, fixedCost: number) {
  const { onPlan, overrun } = projectBids
  const costSpread = overrun.cost - onPlan.cost
  const expectedCost = onPlan.cost + costSpread * overrunPercent / 100
  const expectedYears = onPlan.years + (overrun.years - onPlan.years) * overrunPercent / 100
  const breakEvenPercent = (fixedCost - onPlan.cost) * 100 / costSpread
  return { expectedCost, expectedYears, breakEvenPercent }
}
