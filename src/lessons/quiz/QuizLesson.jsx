import { useCallback, useRef, useState } from 'react'
import { Buddy } from '../../components/Buddy.jsx'
import { Bubble } from '../../components/Bubble.jsx'
import { Button, BackButton } from '../../components/Button.jsx'
import { ICONS } from '../../components/icons.jsx'
import { LessonScreen } from '../../components/LessonScreen.jsx'
import { useBuddyMood } from '../../hooks/useBuddyMood.js'
import { useOnShow } from '../../hooks/useOnShow.js'
import { burst } from '../../lib/fx'
import { sfx } from '../../lib/sound'
import { useProgress } from '../../state/ProgressContext.jsx'
import { useRouter } from '../../state/RouterContext.jsx'
import { useSpeech } from '../../state/SpeechContext.jsx'
import { QUESTIONS } from './quizData.js'

/** House two: four questions about files and folders. */
export function QuizLesson() {
  const { show } = useRouter()
  const { say } = useSpeech()
  const { markDone } = useProgress()
  const [buddyRef, mood] = useBuddyMood()

  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState({})
  const [answered, setAnswered] = useState(false)
  const [finished, setFinished] = useState(false)
  const cardRef = useRef(null)

  const question = QUESTIONS[index]
  const last = index === QUESTIONS.length - 1
  const showWhy = Object.values(picks).some((state) => state === 'right' || state === 'wrong')

  const dotClass = (i) => {
    if (finished || i < index) return 'done'
    if (i === index) return answered ? 'done' : 'on'
    return ''
  }

  const start = useCallback(() => {
    setIndex(0)
    setPicks({})
    setAnswered(false)
    setFinished(false)
    say('have a go')
  }, [say])

  const finish = useCallback(() => {
    markDone('quiz')
    sfx('win')
    mood('happy')
    say('all four!')
    setFinished(true)
    const rect = cardRef.current.getBoundingClientRect()
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 30, spread: 250 })
  }, [markDone, mood, say])

  const choose = (event) => {
    const option = event.target.closest?.('.opt')
    if (!option || answered || finished) return
    const k = Number(option.dataset.k)
    const rect = option.getBoundingClientRect()
    if (k === question.right) {
      setAnswered(true)
      setPicks((current) => {
        const next = {}
        QUESTIONS[index].opts.forEach((_, i) => {
          next[i] = i === k ? 'right' : 'dim'
        })
        return { ...current, ...next }
      })
      sfx('right')
      burst(rect.left + 30, rect.top + rect.height / 2, { count: 12, spread: 110 })
      mood('happy')
      say('got it!')
    } else {
      setPicks((current) => ({ ...current, [k]: 'wrong' }))
      sfx('wrong')
      mood('oops')
      say('almost, read it again')
      setTimeout(() => setPicks((current) => ({ ...current, [k]: 'dim' })), 460)
    }
  }

  const next = () => {
    if (!last) {
      setIndex(index + 1)
      setPicks({})
      setAnswered(false)
      sfx('tap')
      return
    }
    finish()
  }

  useOnShow('quiz', start)

  return (
    <LessonScreen id="quiz">
      <div className="quiz-top">
        <BackButton onClick={() => show('home')} />
        <div className="dots" aria-hidden="true">
          {QUESTIONS.map((_, i) => (
            <i key={i} className={dotClass(i)} />
          ))}
        </div>
        <span className="spacer" aria-hidden="true" />
      </div>

      <div className="quiz-wrap">
        <div className="qcard" id="qcard" ref={cardRef} onClick={choose}>
          {finished ? (
            <>
              <div className="qart">{ICONS.star}</div>
              <h2>you know your files</h2>
              <p className="why show">
                A file is one thing. A folder is a box for things like it. That is the whole trick.
              </p>
              <div className="qfoot" style={{ justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <Button onClick={start}>play again</Button>
                <Button ghost onClick={() => show('home')}>
                  back home
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="qart">
                <div className={`mini-file${question.art.icon ? '' : ' name-chip'}`}>
                  {question.art.icon ? ICONS[question.art.icon] : null}
                  <span>{question.art.name}</span>
                </div>
              </div>
              <h2>{question.q}</h2>
              <div className="opts">
                {question.opts.map((option, k) => (
                  <button key={k} className={`opt${picks[k] ? ` ${picks[k]}` : ''}`} data-k={k}>
                    <span className="tick">{ICONS.tick}</span>
                    <span>{option}</span>
                  </button>
                ))}
              </div>
              <p className={`why${showWhy ? ' show' : ''}`}>
                {question.why}
              </p>
            </>
          )}
        </div>
      </div>

      {!finished && (
        <div className="qfoot">
          <div className="buddy-row quiz-buddy">
            <Buddy svgRef={buddyRef} />
            <Bubble small />
          </div>
          <Button className={`next${answered ? ' show' : ''}`} onClick={next}>
            {last ? 'done' : 'next'}
          </Button>
        </div>
      )}
    </LessonScreen>
  )
}
