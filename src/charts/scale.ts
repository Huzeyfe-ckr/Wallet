/** Graduations rondes de zéro jusqu'au-dessus de `max`. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0]
  const rough = max / count
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= rough)!
  const ticks = [0]
  while (ticks.at(-1)! < max) ticks.push(ticks.length * step)
  return ticks
}

/** Échelle linéaire du domaine vers les pixels. */
export function linear(domain: [number, number], range: [number, number]) {
  const ratio = domain[1] === domain[0] ? 0 : (range[1] - range[0]) / (domain[1] - domain[0])
  return (value: number) => range[0] + (value - domain[0]) * ratio
}
