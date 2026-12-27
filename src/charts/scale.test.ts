import { expect, it } from 'vitest'
import { linear, niceTicks } from './scale'

it.each([
  [97, [0, 25, 50, 75, 100]],
  [812, [0, 250, 500, 750, 1000]],
  [100, [0, 25, 50, 75, 100]],
  [0, [0]],
])('gradue jusqu’à %i avec des nombres ronds', (max, ticks) => {
  expect(niceTicks(max)).toEqual(ticks)
})

it('projette une valeur en pixels', () => {
  const y = linear([0, 100], [200, 0])
  expect([y(0), y(50), y(100)]).toEqual([200, 100, 0])
})
