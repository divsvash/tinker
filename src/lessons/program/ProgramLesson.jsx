import { useCallback, useRef, useState } from 'react'
import { Buddy } from '../../components/Buddy.jsx'
import { Bubble } from '../../components/Bubble.jsx'
import { Button } from '../../components/Button.jsx'
import { FinishBanner } from '../../components/FinishBanner.jsx'
import { ICONS } from '../../components/icons.jsx'
import { LessonScreen } from '../../components/LessonScreen.jsx'
import { ScreenTop } from '../../components/ScreenTop.jsx'
import { useBuddyMood } from '../../hooks/useBuddyMood.js'
import { useFlash } from '../../hooks/useFlash.js'
import { useOnShow } from '../../hooks/useOnShow.js'
import { burst } from '../../lib/fx'
import { sfx } from '../../lib/sound'
import { useProgress } from '../../state/ProgressContext.jsx'
import { useRouter } from '../../state/RouterContext.jsx'
import { useSpeech } from '../../state/SpeechContext.jsx'
import { ARROWS, ICON_FOR } from './programArt.jsx'
import { INSTRUCTIONS, LEVELS, atGoal, runProgram, startState } from './program.js'

const STEP_MS = 460

/** House seven: build a list of instructions and watch the robot walk it. */
export function ProgramLesson() {
  const { show } = useRouter()
  const { say } = useSpeech()
  const { markDone } = useProgress()
  const [buddyRef, mood] = useBuddyMood()
  const [flash, flashFor] = useFlash()

  const [levelIndex, setLevelIndex] = useState(0)
  const [program, setProgram] = useState([])
  const [state, setState] = useState(() => startState(LEVELS[0]))
  const [running, setRunning] = useState(null)
  const [banner, setBanner] = useState(false)
  const timers = useRef([])

  const level = LEVELS[levelIndex]

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const reset = useCallback(
    (index = 0) => {
      clearTimers()
      setLevelIndex(index)
      setProgram([])
      setState(startState(LEVELS[index]))
      setRunning(null)
      setBanner(false)
    },
    [],
  )

  const add = (id) => {
    if (running || banner) return
    setProgram((current) => [...current, id])
    sfx('tap')
  }

  const undo = () => {
    if (running || banner) return
    setProgram((current) => current.slice(0, -1))
    sfx('tap')
  }

  const run = () => {
    if (running || banner || program.length === 0) return
    const { frames } = runProgram(level, program)
    setState(startState(level))
    setRunning(0)
    say('watch it walk')
    frames.forEach((frame, i) => {
      timers.current.push(
        setTimeout(() => {
          setState({ x: frame.x, y: frame.y, dir: frame.dir, hasGem: frame.hasGem })
          setRunning(i)
          if (frame.bumped) {
            sfx('wrong')
            flashFor('board', 'bump', 420)
          } else {
            sfx('tap')
          }
          const last = i === frames.length - 1
          if (!last) return
          timers.current.push(
            setTimeout(() => {
              setRunning(null)
              if (atGoal(frame, level)) {
                const next = levelIndex + 1
                if (next < LEVELS.length) {
                  sfx('right')
                  mood('happy')
                  say('it got there! next one')
                  timers.current.push(setTimeout(() => reset(next), 900))
                } else {
                  finish()
                }
              } else {
                sfx('wrong')
                mood('oops')
                say('not there yet, try again')
              }
            }, STEP_MS),
          )
        }, i * STEP_MS),
      )
    })
  }

  const finish = () => {
    markDone('program')
    sfx('win')
    mood('happy')
    say('it got there!')
    setBanner(true)
    const rect = document.getElementById('program-board').getBoundingClientRect()
    burst(rect.left + rect.width / 2, rect.top + rect.height * 0.4, { count: 32, spread: 250 })
  }

  useOnShow('program', () => {
    if (banner) reset(0)
    say('build a list, then run it')
  })

  const cell = (x, y) => {
    const isGoal = level.goal.x === x && level.goal.y === y
    const isGem = level.gem && level.gem.x === x && level.gem.y === y
    return (
      <div
        key={`${x}-${y}`}
        className={`cell${isGoal ? ' goal' : ''}${isGem ? ' gem' : ''}`}
        style={{ gridColumn: x + 1, gridRow: y + 1 }}
      >
        {isGoal ? <span className="goal-star">{ICONS.star}</span> : null}
        {isGem && !state.hasGem ? <span className="gem-dot" /> : null}
      </div>
    )
  }

  return (
    <LessonScreen id="program">
      <ScreenTop title="what a program is" onHome={() => show('home')} />

      <div className="stage">
        <div className="buddy-row">
          <Buddy svgRef={buddyRef} />
          <Bubble />
        </div>

        <div
          id="program-board"
          className={`program-board${flash.board === 'bump' ? ' bump' : ''}`}
          style={{ '--size': level.size }}
        >
          {Array.from({ length: level.size * level.size }, (_, i) =>
            cell(i % level.size, Math.floor(i / level.size)),
          )}
          <div
            className="robot"
            style={{
              '--x': state.x,
              '--y': state.y,
              '--dir': state.dir,
            }}
          >
            <Buddy />
            <span className="robot-arrow" aria-hidden="true">
              {ARROWS[state.dir]}
            </span>
          </div>
        </div>

        <div className="program-strip" aria-label="the list of instructions">
          {program.length === 0 ? (
            <span className="strip-empty">nothing yet. add a step</span>
          ) : (
            program.map((id, i) => (
              <span
                key={i}
                className={`chip${running !== null && i === running ? ' now' : ''}${
                  running !== null && i < running ? ' done' : ''
                }`}
              >
                {ICON_FOR[id]}
              </span>
            ))
          )}
        </div>

        <div className="program-tools">
          {INSTRUCTIONS.map((instruction) => (
            <button
              key={instruction.id}
              className="inst"
              onClick={() => add(instruction.id)}
              aria-label={instruction.label}
            >
              {ICON_FOR[instruction.id]}
              <span>{instruction.label}</span>
            </button>
          ))}
        </div>

        <div className="program-run">
          <Button onClick={run}>run it</Button>
          <Button ghost onClick={undo}>
            undo
          </Button>
          <Button ghost onClick={() => reset(levelIndex)}>
            clear
          </Button>
        </div>

        <FinishBanner
          open={banner}
          title="it followed the list"
          subtitle="order is everything"
          onAgain={() => reset(0)}
          onHome={() => show('home')}
        />
      </div>
    </LessonScreen>
  )
}
