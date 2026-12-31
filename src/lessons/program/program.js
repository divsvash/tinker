/* The little language the robot understands, and the rules for running it. */

export const INSTRUCTIONS = [
  { id: 'step', label: 'step' },
  { id: 'left', label: 'turn left' },
  { id: 'pick', label: 'pick up' },
]

// up, right, down, left
export const DIRECTIONS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]

export const LEVELS = [
  {
    id: 'straight',
    size: 5,
    start: { x: 0, y: 2, dir: 1 },
    goal: { x: 3, y: 2 },
    gem: null,
    hint: 'three steps, that is all',
  },
  {
    id: 'corner',
    size: 5,
    start: { x: 0, y: 4, dir: 1 },
    goal: { x: 2, y: 1 },
    gem: { x: 2, y: 4 },
    hint: 'walk, then turn, then walk',
  },
]

const inside = (x, y, size) => x >= 0 && y >= 0 && x < size && y < size

export function startState(level) {
  return { x: level.start.x, y: level.start.y, dir: level.start.dir, hasGem: false }
}

/**
 * Runs a program and returns one frame per instruction, so the screen can walk
 * the list instead of jumping to the end.
 */
export function runProgram(level, program) {
  let state = startState(level)
  const frames = []

  for (const instruction of program) {
    let bumped = false
    if (instruction === 'step') {
      const [dx, dy] = DIRECTIONS[state.dir]
      const nx = state.x + dx
      const ny = state.y + dy
      if (inside(nx, ny, level.size)) state = { ...state, x: nx, y: ny }
      else bumped = true
    } else if (instruction === 'left') {
      state = { ...state, dir: (state.dir + 3) % 4 }
    } else if (instruction === 'pick') {
      if (level.gem && level.gem.x === state.x && level.gem.y === state.y) {
        state = { ...state, hasGem: true }
      }
    }
    frames.push({ ...state, instruction, bumped })
  }

  return { frames, end: state }
}

export const atGoal = (state, level) => state.x === level.goal.x && state.y === level.goal.y
