import { describe, expect, it } from 'vitest'
import { createBody, hasArrived, stepSpring } from './spring.js'

function settle(body, frames = 400) {
  let current = body
  for (let i = 0; i < frames; i++) current = stepSpring(current, 1 / 60)
  return current
}

describe('stepSpring', () => {
  it('moves toward the target without overshooting it in one frame', () => {
    const after = stepSpring(createBody({ x: 0, y: 0, tx: 100, ty: 40 }), 1 / 60)
    expect(after.x).toBeGreaterThan(0)
    expect(after.x).toBeLessThan(100)
    expect(after.y).toBeGreaterThan(0)
  })

  it('settles on the target and says it has arrived', () => {
    const end = settle(createBody({ x: 0, y: 0, tx: 120, ty: 80 }))
    expect(end.x).toBeCloseTo(120, 1)
    expect(end.y).toBeCloseTo(80, 1)
    expect(hasArrived(end)).toBe(true)
  })

  it('is not there after a single frame', () => {
    expect(hasArrived(stepSpring(createBody({ tx: 300 }), 1 / 60))).toBe(false)
  })

  it('grows the scale toward its own target', () => {
    expect(settle(createBody({ ts: 1.07 })).s).toBeCloseTo(1.07, 2)
  })

  it('leaves the body it was given alone', () => {
    const start = createBody({ x: 10, tx: 90 })
    stepSpring(start, 1 / 60)
    expect(start.x).toBe(10)
  })
})
