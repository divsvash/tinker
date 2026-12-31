import { describe, expect, it } from 'vitest'
import { PATTERNS, buildRound, isRight } from './patterns.js'

const fixed = () => 0.42

describe('buildRound', () => {
  it('leaves one gap and knows what belongs in it', () => {
    for (const pattern of PATTERNS) {
      const round = buildRound(pattern, fixed)
      expect(round.sequence).toHaveLength(pattern.length - 1)
      const expected = pattern.unit[(pattern.length - 1) % pattern.unit.length]
      expect(isRight(round.answer, expected)).toBe(true)
    }
  })

  it('always offers three options, one of them right', () => {
    for (const pattern of PATTERNS) {
      const round = buildRound(pattern, fixed)
      expect(round.options).toHaveLength(3)
      expect(round.options.filter((option) => isRight(option, round.answer))).toHaveLength(1)
    }
  })

  it('keeps the wrong options wrong', () => {
    for (const pattern of PATTERNS) {
      const round = buildRound(pattern, fixed)
      const wrong = round.options.filter((option) => !isRight(option, round.answer))
      expect(wrong).toHaveLength(2)
      expect(new Set(round.options.map((o) => `${o.shape}-${o.color}`)).size).toBe(3)
    }
  })

  it('follows each pattern its own way', () => {
    const ab = buildRound(PATTERNS[0], fixed)
    expect(ab.answer.shape).toBe('square')
    const abc = buildRound(PATTERNS[1], fixed)
    expect(abc.answer.color).toBe('#e5407a')
    const aab = buildRound(PATTERNS[3], fixed)
    expect(aab.answer.shape).toBe('circle')
  })
})
