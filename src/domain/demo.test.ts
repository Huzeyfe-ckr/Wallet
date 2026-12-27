import { expect, it } from 'vitest'
import { createDemo } from './demo'
import { parseAppData, serialize } from './schema'

const demo = createDemo('2027-03-15')

it('donne toujours le même exemple, sans dépense dans le futur', () => {
  expect(createDemo('2027-03-15')).toEqual(demo)
  expect(demo.expenses.length).toBeGreaterThan(100)
  expect(demo.expenses.every(({ date }) => date <= '2027-03-15')).toBe(true)
})

it('respecte le format enregistré', () => {
  expect(parseAppData(JSON.parse(serialize(demo)))).toEqual(demo)
})
