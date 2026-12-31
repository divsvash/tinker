import { useCallback, useEffect, useRef, useState } from 'react'
import { Buddy } from '../../components/Buddy.jsx'
import { Bubble } from '../../components/Bubble.jsx'
import { FinishBanner } from '../../components/FinishBanner.jsx'
import { LessonScreen } from '../../components/LessonScreen.jsx'
import { ScreenTop } from '../../components/ScreenTop.jsx'
import { useBuddyMood } from '../../hooks/useBuddyMood.js'
import { useOnShow } from '../../hooks/useOnShow.js'
import { burst, ring } from '../../lib/fx'
import { charFor, pick } from '../../lib/math'
import { sfx } from '../../lib/sound'
import { useProgress } from '../../state/ProgressContext.jsx'
import { useRouter } from '../../state/RouterContext.jsx'
import { useSpeech } from '../../state/SpeechContext.jsx'
import { RIGHT_WORDS, STEPS, VALUES } from './bitsData.js'

/** House four: eight switches, one letter at a time. */
export function BitsLesson() {
  const { show } = useRouter()
  const { say } = useSpeech()
  const { markDone } = useProgress()
  const [buddyRef, mood] = useBuddyMood()

  const [on, setOn] = useState(() => VALUES.map(() => false))
  const [step, setStep] = useState(0)
  const [locked, setLocked] = useState(false)
  const [finished, setFinished] = useState(false)
  const [got, setGot] = useState([])
  const lampRef = useRef(null)

  const value = VALUES.reduce((total, worth, i) => (on[i] ? total + worth : total), 0)
  const printable = value >= 32 && value <= 126

  const build = useCallback(() => {
    setOn(VALUES.map(() => false))
    setStep(0)
    setLocked(false)
    setFinished(false)
    setGot([])
  }, [])

  const hit = useCallback(() => {
    setLocked(true)
    setGot((current) => [...current, STEPS[step].letter])
    const rect = lampRef.current.getBoundingClientRect()
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 16, spread: 150 })
    ring(rect.left + rect.width / 2, rect.top + rect.height / 2, '#ffc53d')
    sfx('right')
    mood('happy')
    say(pick(RIGHT_WORDS))
    setTimeout(() => {
      setLocked(false)
      if (step + 1 >= STEPS.length) {
        setFinished(true)
        say('you spelled hi')
        markDone('bits')
        sfx('win')
      } else {
        setStep(step + 1)
      }
    }, 950)
  }, [markDone, mood, say, step])

  useEffect(() => {
    if (locked || finished || step >= STEPS.length) return
    if (value === STEPS[step].code) hit()
  }, [value, locked, finished, step, hit])

  const toggle = (i) => {
    if (finished) return
    setOn((current) => current.map((state, k) => (k === i ? !state : state)))
    sfx(on[i] ? 'tap' : 'pick')
  }

  useOnShow('bits', () => {
    if (finished) build()
    say('flip the switches')
  })

  return (
    <LessonScreen id="bits">
      <ScreenTop title="bits + bytes" onHome={() => show('home')} />

      <div className="stage">
        <div className="buddy-row">
          <Buddy svgRef={buddyRef} />
          <Bubble />
        </div>

        <div className="bits-board">
          <div className="lamp-row">
            <div className={`lamp${printable ? ' on' : ''}`} ref={lampRef}>
              <span>{charFor(value)}</span>
            </div>
            <div className="lamp-num">{value}</div>
          </div>

          <div className="ask-row">
            <span className="ask">{STEPS[Math.min(step, STEPS.length - 1)].ask}</span>
            <span className="code-chip">{STEPS[Math.min(step, STEPS.length - 1)].hint}</span>
          </div>

          <div className="switch-row">
            {VALUES.map((worth, i) => (
              <button
                key={worth}
                className={`sw${on[i] ? ' on' : ''}`}
                data-i={i}
                aria-pressed={on[i] ? 'true' : 'false'}
                aria-label={`switch worth ${worth}`}
                onClick={() => toggle(i)}
              >
                <span className="sw-track">
                  <span className="sw-knob" />
                </span>
                <span className="sw-val">{worth}</span>
              </button>
            ))}
          </div>

          <div className="word-strip">
            {STEPS.map((item, i) => (
              <span key={item.letter} className={`word-slot${got[i] ? ' got' : ''}`}>
                {got[i] || '?'}
              </span>
            ))}
          </div>
        </div>

        <FinishBanner
          open={finished}
          title="you spelled hi"
          subtitle="eight on-offs, one letter at a time"
          onAgain={build}
          onHome={() => show('home')}
        />
      </div>
    </LessonScreen>
  )
}
