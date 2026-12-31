import { useCallback, useEffect, useRef, useState } from 'react'
import { Buddy } from '../components/Buddy.jsx'
import { Bubble } from '../components/Bubble.jsx'
import { useBuddyMood } from '../hooks/useBuddyMood.js'
import { useOnShow } from '../hooks/useOnShow.js'
import { burst } from '../lib/fx'
import { numberWord } from '../lib/math'
import { sfx } from '../lib/sound'
import { LESSONS, unlockedLessons } from '../lessons/registry.js'
import { useProgress } from '../state/ProgressContext.jsx'
import { useRouter } from '../state/RouterContext.jsx'
import { useSpeech } from '../state/SpeechContext.jsx'
import { HouseTile } from './HouseTile.jsx'

const MARK = (
  <svg className="mark" viewBox="0 0 48 48" aria-hidden="true">
    <path
      d="M6 16 a4 4 0 0 1 4 -4 h9 l4 5 h13 a4 4 0 0 1 4 4 v17 a4 4 0 0 1 -4 4 H10 a4 4 0 0 1 -4 -4 z"
      fill="#ffc53d"
      stroke="#2f1a10"
      strokeWidth="3.4"
      strokeLinejoin="round"
    />
    <circle cx="19" cy="27" r="2.6" fill="#2f1a10" />
    <circle cx="29" cy="27" r="2.6" fill="#2f1a10" />
    <path d="M20 33 q4 4 8 0" stroke="#2f1a10" strokeWidth="2.6" fill="none" strokeLinecap="round" />
  </svg>
)

const BALLOON = (
  <svg className="balloon" viewBox="0 0 100 132" aria-hidden="true">
    <path
      d="M50 6 C24 6 8 28 8 50 C8 70 26 82 50 90 C74 82 92 70 92 50 C92 28 76 6 50 6 Z"
      fill="#ff6a3d"
      stroke="#2f1a10"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <path d="M50 6 C38 22 34 50 38 88 M50 6 C62 22 66 50 62 88" fill="none" stroke="#2f1a10" strokeWidth="3" opacity=".55" />
    <path d="M14 44 C30 54 70 54 86 44" fill="none" stroke="#ffc53d" strokeWidth="7" strokeLinecap="round" />
    <path d="M38 90 L36 106 M62 90 L64 106" stroke="#2f1a10" strokeWidth="3" strokeLinecap="round" />
    <rect x="34" y="104" width="32" height="22" rx="5" fill="#ffc53d" stroke="#2f1a10" strokeWidth="4" />
  </svg>
)

/** The street. One house per lesson, and the note underneath keeps score. */
export function HomeScreen() {
  const { screen, show } = useRouter()
  const { say } = useSpeech()
  const { done } = useProgress()
  const [buddyRef, mood] = useBuddyMood()
  const [party, setParty] = useState(false)

  const street = useRef(null)
  const celebrated = useRef(false)
  const partyTimer = useRef(0)

  const open = unlockedLessons()
  const finished = open.filter((lesson) => done.has(lesson.id)).length
  const allDone = finished === open.length && open.length > 0

  const celebrate = useCallback(() => {
    celebrated.current = true
    sfx('win')
    mood('happy')
    say('you did everything!')
    const rect = street.current.getBoundingClientRect()
    burst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.3, { count: 36, spread: 300 })
    setTimeout(() => burst(rect.left + rect.width * 0.22, rect.top + rect.height * 0.5, { count: 24, spread: 230 }), 200)
    setTimeout(() => burst(rect.left + rect.width * 0.78, rect.top + rect.height * 0.5, { count: 24, spread: 230 }), 400)
    setParty(true)
    clearTimeout(partyTimer.current)
    partyTimer.current = setTimeout(() => setParty(false), 2000)
  }, [mood, say])

  useOnShow('home', () => {
    if (allDone) {
      if (celebrated.current) say(`all ${numberWord(open.length)} done!`)
      else celebrate()
    } else {
      say(finished ? 'pick the next one' : 'pick a place to poke')
    }
  })

  useEffect(() => () => clearTimeout(partyTimer.current), [])

  const note = allDone
    ? `all ${numberWord(open.length)}, done!`
    : finished === 0
      ? `${numberWord(open.length)} places to poke. pick one`
      : `${finished} of ${numberWord(open.length)} done`

  return (
    <section className={`screen${screen === 'home' ? ' active' : ''}`} id="screen-home">
      <div className="home-head">
        <div className="wordmark">
          <span aria-hidden="true">{MARK}</span>
          <div>
            <h1>tinker town</h1>
            <p>a place to poke at computers + numbers</p>
          </div>
        </div>
        <div className="home-buddy">
          <Buddy svgRef={buddyRef} />
          <Bubble />
        </div>
      </div>

      <div className="home-scene">
        {BALLOON}
        <div className={`street${party ? ' party' : ''}`} ref={street}>
          {LESSONS.map((lesson, index) => (
            <HouseTile
              key={lesson.id}
              lesson={lesson}
              index={index}
              done={done.has(lesson.id)}
              onOpen={(id) => {
                sfx('tap')
                show(id)
              }}
            />
          ))}
        </div>
        <p className={`tiles-note${allDone ? ' note-big' : ''}`}>{note}</p>
      </div>
    </section>
  )
}
