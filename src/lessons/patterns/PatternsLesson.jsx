import { useCallback, useState } from 'react'
import { Buddy } from '../../components/Buddy.jsx'
import { Bubble } from '../../components/Bubble.jsx'
import { FinishBanner } from '../../components/FinishBanner.jsx'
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
import { PATTERNS, buildRound, isRight } from './patterns.js'
import { Tile } from './Tile.jsx'

/** House eight: what comes next? Four rounds, four kinds of pattern. */
export function PatternsLesson() {
  const { show } = useRouter()
  const { say } = useSpeech()
  const { markDone } = useProgress()
  const [buddyRef, mood] = useBuddyMood()
  const [flash, flashFor] = useFlash()

  const [round, setRound] = useState(0)
  const [data, setData] = useState(() => buildRound(PATTERNS[0]))
  const [solved, setSolved] = useState(false)
  const [dimmed, setDimmed] = useState([])
  const [banner, setBanner] = useState(false)

  const pattern = PATTERNS[round]

  const start = useCallback(() => {
    setRound(0)
    setData(buildRound(PATTERNS[0]))
    setSolved(false)
    setDimmed([])
    setBanner(false)
  }, [])

  const finish = useCallback(() => {
    markDone('patterns')
    sfx('win')
    mood('happy')
    say('you found every pattern')
    setBanner(true)
    const board = document.getElementById('pattern-board')
    const rect = board.getBoundingClientRect()
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 30, spread: 240 })
  }, [markDone, mood, say])

  const choose = (option, index, event) => {
    if (solved || banner) return
    if (isRight(option, data.answer)) {
      setSolved(true)
      sfx('right')
      mood('happy')
      say('that is the one')
      const rect = event.currentTarget.getBoundingClientRect()
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 16, spread: 150 })
      setTimeout(() => {
        const next = round + 1
        if (next >= PATTERNS.length) {
          finish()
          return
        }
        setRound(next)
        setData(buildRound(PATTERNS[next]))
        setSolved(false)
        setDimmed([])
        say('next one')
      }, 900)
    } else {
      sfx('wrong')
      mood('oops')
      say('look at the order again')
      flashFor(index, 'wrong', 460)
      setDimmed((current) => [...current, index])
    }
  }

  useOnShow('patterns', () => {
    if (banner) start()
    say('what comes next?')
  })

  return (
    <LessonScreen id="patterns">
      <ScreenTop title="patterns" onHome={() => show('home')} />

      <div className="stage">
        <div className="buddy-row">
          <Buddy svgRef={buddyRef} />
          <Bubble />
        </div>

        <div className="pattern-board" id="pattern-board">
          <div className="pattern-strip">
            {data.sequence.map((item, i) => (
              <Tile key={i} item={item} />
            ))}
            <div className={`pattern-gap${solved ? ' filled' : ''}`}>
              {solved ? <Tile item={data.answer} /> : '?'}
            </div>
          </div>
          <div className="pattern-dots" aria-hidden="true">
            {PATTERNS.map((item, i) => (
              <i key={item.id} className={i < round || solved ? 'done' : i === round ? 'on' : ''} />
            ))}
          </div>
        </div>

        <div className="pattern-options">
          {data.options.map((option, index) => (
            <button
              key={`${option.shape}-${option.color}`}
              className={`option${dimmed.includes(index) ? ' dim' : ''}${
                flash[index] === 'wrong' ? ' wrong' : ''
              }`}
              aria-label={`${option.color} ${option.shape}`}
              onClick={(event) => choose(option, index, event)}
            >
              <Tile item={option} />
            </button>
          ))}
        </div>

        <FinishBanner
          open={banner}
          title="every pattern found"
          subtitle="you saw the order"
          onAgain={start}
          onHome={() => show('home')}
        />
      </div>
    </LessonScreen>
  )
}
