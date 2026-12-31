import { useCallback, useRef, useState } from 'react'
import { Buddy } from '../../components/Buddy.jsx'
import { Bubble } from '../../components/Bubble.jsx'
import { FinishBanner } from '../../components/FinishBanner.jsx'
import { LessonScreen } from '../../components/LessonScreen.jsx'
import { ScreenTop } from '../../components/ScreenTop.jsx'
import { useBuddyMood } from '../../hooks/useBuddyMood.js'
import { useDragSpring } from '../../hooks/useDragSpring.js'
import { useFlash } from '../../hooks/useFlash.js'
import { useOnShow } from '../../hooks/useOnShow.js'
import { burst } from '../../lib/fx'
import { pick } from '../../lib/math'
import { sfx } from '../../lib/sound'
import { useProgress } from '../../state/ProgressContext.jsx'
import { useRouter } from '../../state/RouterContext.jsx'
import { useSpeech } from '../../state/SpeechContext.jsx'
import { FIT_WORDS, SHAPES } from './shapesData.js'
import { ShapeArt } from './ShapeArt.jsx'

/** House six: every shape has one hole it fits. */
export function ShapesLesson() {
  const { show } = useRouter()
  const { say } = useSpeech()
  const { markDone } = useProgress()
  const [buddyRef, mood] = useBuddyMood()

  const [filled, setFilled] = useState({})
  const [picked, setPicked] = useState(null)
  const [banner, setBanner] = useState(false)
  const [flash, flashFor] = useFlash()

  const trayRef = useRef(null)
  const boardRef = useRef(null)

  const build = useCallback(() => {
    setFilled({})
    setPicked(null)
    setBanner(false)
  }, [])

  const finish = useCallback(() => {
    markDone('shapes')
    sfx('win')
    say('all the shapes fit')
    setBanner(true)
  }, [markDone, say])

  const place = useCallback(
    (id, hole) => {
      setFilled((current) => {
        const next = { ...current, [id]: true }
        if (Object.keys(next).length === SHAPES.length) setTimeout(finish, 480)
        return next
      })
      sfx('right')
      mood('happy')
      say(pick(FIT_WORDS))
      const rect = hole.getBoundingClientRect()
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 14, spread: 130 })
    },
    [finish, mood, say],
  )

  const tryPlace = useCallback(
    (id, hole) => {
      if (!hole || !hole.classList.contains('hole') || hole.classList.contains('filled')) return
      if (hole.dataset.shape === id) {
        place(id, hole)
        return
      }
      flashFor(hole.dataset.shape, 'nope', 440)
      flashFor(id, 'psst', 1500)
      sfx('wrong')
      mood('oops')
      say('that one does not fit')
    },
    [flashFor, mood, place, say],
  )

  const drag = useDragSpring({
    rootRef: trayRef,
    itemSelector: '.shape',
    targetSelector: '.hole',
    onPick: () => {
      setPicked(null)
      sfx('pick')
    },
    onDrop: (el, hole) => {
      if (!hole) return undefined
      return { settle: () => tryPlace(el.dataset.shape, hole) }
    },
    onTap: (el) => setPicked((current) => (current === el.dataset.shape ? null : el.dataset.shape)),
  })

  const onHoleClick = (event) => {
    const hole = event.target.closest?.('.hole')
    if (!hole || banner) return
    if (!picked) {
      flashFor(hole.dataset.shape, 'nope', 420)
      sfx('tap')
      say('pick a shape first')
      return
    }
    const id = picked
    setPicked(null)
    tryPlace(id, hole)
  }

  useOnShow('shapes', () => {
    if (banner) build()
    say('drag a shape to its hole')
  })

  return (
    <LessonScreen id="shapes">
      <ScreenTop title="shapes" onHome={() => show('home')} />

      <div className="stage">
        <div className="buddy-row">
          <Buddy svgRef={buddyRef} />
          <Bubble />
        </div>

        <div className="board" ref={boardRef} onClick={onHoleClick}>
          {SHAPES.map((shape) => (
            <div
              key={shape.id}
              className={[
                'hole',
                filled[shape.id] ? 'filled' : '',
                flash[shape.id] === 'nope' ? 'nope' : '',
                flash[shape.id] === 'psst' ? 'psst' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              role="button"
              tabIndex={0}
              aria-label={`${shape.id} hole`}
              data-shape={shape.id}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                onHoleClick({ target: event.currentTarget })
              }}
            >
              <ShapeArt shape={shape} className="cut" filled={false} />
              <div className="in">
                {filled[shape.id] ? (
                  <button
                    className="shape gone"
                    data-shape={shape.id}
                    data-drag-key={`shape-${shape.id}`}
                    aria-label={shape.id}
                    tabIndex={-1}
                  >
                    <ShapeArt shape={shape} className="body" />
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <div className="tray" ref={trayRef}>
          {SHAPES.filter((shape) => !filled[shape.id]).map((shape) => (
            <button
              key={shape.id}
              className={`shape${picked === shape.id ? ' picked' : ''}`}
              data-shape={shape.id}
              data-drag-key={`shape-${shape.id}`}
              aria-label={shape.id}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                setPicked((current) => (current === shape.id ? null : shape.id))
                sfx('pick')
              }}
            >
              <ShapeArt shape={shape} className="body" />
            </button>
          ))}
        </div>

        <FinishBanner
          open={banner}
          title="all in"
          subtitle="every shape found its hole"
          onAgain={build}
          onHome={() => show('home')}
        />
      </div>
    </LessonScreen>
  )
}
