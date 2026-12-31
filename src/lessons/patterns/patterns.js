/* Four kinds of pattern, each a repeating unit with a gap at the end. */

const circle = (color) => ({ shape: 'circle', color })
const square = (color) => ({ shape: 'square', color })
const star = (color) => ({ shape: 'star', color })

export const PATTERNS = [
  {
    id: 'ab',
    name: 'one of each',
    unit: [circle('#ffc53d'), square('#12a89b')],
    length: 6,
  },
  {
    id: 'abc',
    name: 'three in a row',
    unit: [circle('#ffc53d'), circle('#12a89b'), circle('#e5407a')],
    length: 6,
  },
  {
    id: 'aabb',
    name: 'two of each',
    unit: [circle('#e5407a'), circle('#e5407a'), square('#3fae52'), square('#3fae52')],
    length: 7,
  },
  {
    id: 'aab',
    name: 'two then one',
    unit: [star('#ffc53d'), star('#ffc53d'), circle('#12a89b')],
    length: 6,
  },
]

const key = (item) => `${item.shape}-${item.color}`
const same = (a, b) => key(a) === key(b)

/** Everything a round needs: the tiles to show, the answer, three options. */
export function buildRound(pattern, rng = Math.random) {
  const sequence = Array.from({ length: pattern.length - 1 }, (_, i) => pattern.unit[i % pattern.unit.length])
  const answer = pattern.unit[(pattern.length - 1) % pattern.unit.length]

  const pool = []
  for (const item of pattern.unit) if (!pool.some((other) => same(other, item))) pool.push(item)
  for (const shape of ['circle', 'square', 'star']) {
    for (const color of ['#ffc53d', '#12a89b', '#e5407a', '#3fae52']) {
      const item = { shape, color }
      if (!pool.some((other) => same(other, item))) pool.push(item)
    }
  }

  const wrong = []
  const shuffled = [...pool].filter((item) => !same(item, answer))
  while (wrong.length < 2 && shuffled.length) {
    const pick = shuffled.splice(Math.floor(rng() * shuffled.length), 1)[0]
    if (!wrong.some((item) => same(item, pick))) wrong.push(pick)
  }

  const options = [...wrong, answer]
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[options[i], options[j]] = [options[j], options[i]]
  }

  return { sequence, answer, options }
}

export const isRight = (option, answer) => same(option, answer)
