import { describe, expect, it } from 'vitest'
import { LEVELS, atGoal, runProgram, startState } from './program.js'

const [straight, corner] = LEVELS

describe('runProgram', () => {
  it('walks forward one cell per step', () => {
    const { end } = runProgram(straight, ['step', 'step', 'step'])
    expect(end).toMatchObject({ x: 3, y: 2 })
    expect(atGoal(end, straight)).toBe(true)
  })

  it('turns left without moving', () => {
    const { end } = runProgram(straight, ['left'])
    expect(end).toMatchObject({ x: 0, y: 2, dir: 0 })
  })

  it('bumps instead of walking off the board', () => {
    const { frames, end } = runProgram(straight, ['step', 'step', 'step', 'step', 'step'])
    expect(frames[4].bumped).toBe(true)
    expect(end).toMatchObject({ x: 4, y: 2 })
  })

  it('gets the order wrong if the steps come before the turn', () => {
    const early = runProgram(corner, ['step', 'left', 'step', 'step']).end
    const late = runProgram(corner, ['left', 'step', 'step', 'step']).end
    expect(atGoal(early, corner)).toBe(false)
    expect(late).toMatchObject({ x: 0, y: 1 })
  })

  it('picks up the gem only when standing on it', () => {
    const missed = runProgram(corner, ['step']).end
    expect(missed.hasGem).toBe(false)
  })

  it('returns one frame per instruction', () => {
    const { frames } = runProgram(straight, ['step', 'left', 'pick'])
    expect(frames).toHaveLength(3)
    expect(frames.map((f) => f.instruction)).toEqual(['step', 'left', 'pick'])
  })

  it('starts from the level start state', () => {
    expect(startState(corner)).toEqual({ x: 0, y: 4, dir: 1, hasGem: false })
  })
})
