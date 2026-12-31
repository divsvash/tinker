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
import { burst, ring } from '../../lib/fx'
import { sfx } from '../../lib/sound'
import { useProgress } from '../../state/ProgressContext.jsx'
import { useRouter } from '../../state/RouterContext.jsx'
import { useSpeech } from '../../state/SpeechContext.jsx'
import { ROUNDS } from './addingData.js'

const pileKeys = (round) => ({
  a: Array.from({ length: ROUNDS[round].a }, (_, i) => `a-${i}`),
  b: Array.from({ length: ROUNDS[round].b }, (_, i) => `b-${i}`),
})

/** House five: drag blocks into the basket until the ten bundles up. */
export function AddingLesson() {
  const { show } = useRouter()
  const { say } = useSpeech()
  const { markDone } = useProgress()
  const [buddyRef, mood] = useBuddyMood()

  const [round, setRound] = useState(0)
  const [basket, setBasket] = useState([])
  const [bundle, setBundle] = useState(false)
  const [merging, setMerging] = useState(false)
  const [banner, setBanner] = useState(false)
  const [busy, setBusy] = useState(false)
  const [flash, flashFor] = useFlash()

  const pilesRef = useRef(null)
  const basketNum = useRef(null)
  const keys = pileKeys(round)
  const count = (bundle ? 10 : 0) + basket.length
  const sum = ROUNDS[round].a + ROUNDS[round].b

  const build = useCallback(() => {
    setBasket([])
    setBundle(false)
    setMerging(false)
    setBusy(false)
    setBanner(false)
  }, [])

  const finish = useCallback(() => {
    markDone('adding')
    sfx('win')
    setBanner(true)
  }, [markDone])

  const check = useCallback(
    (nextCount) => {
      if (nextCount !== sum) return
      setBusy(true)
      sfx('right')
      mood('happy')
      say(ROUNDS[round].word)
      const rect = basketNum.current.getBoundingClientRect()
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, { count: 18, spread: 170 })
      setTimeout(() => {
        setBusy(false)
        if (round === 0) {
          setRound(1)
          build()
          say('now a bigger one')
        } else {
          finish()
        }
      }, 1200)
    },
    [build, finish, mood, round, say, sum],
  )

  const dropIn = useCallback(
    (key) => {
      if (busy || banner) return
      const nextCount = count + 1
      setBasket((current) => [...current, key])
      flashFor(key, 'landing', 360)
      sfx('drop')
      if (basketNum.current) {
        basketNum.current.classList.remove('pop')
        void basketNum.current.getBoundingClientRect()
        basketNum.current.classList.add('pop')
        const rect = basketNum.current.getBoundingClientRect()
        ring(rect.left + rect.width / 2, rect.top + rect.height / 2, '#2f1a10')
      }
      if (round === 1 && !bundle && nextCount === 10) {
        setMerging(true)
        setTimeout(() => {
          setBasket([])
          setMerging(false)
          setBundle(true)
          sfx('right')
          say('ten! that is a whole ten')
        }, 280)
        return
      }
      check(nextCount)
    },
    [banner, basketNum, bundle, busy, check, count, flashFor, round, say],
  )

  const drag = useDragSpring({
    rootRef: pilesRef,
    itemSelector: '.blk',
    targetSelector: '.basket',
    onPick: () => {
      sfx('pick')
      say('drop it in the basket')
    },
    onDrop: (el, target) => {
      if (!target) return undefined
      return { settle: () => dropIn(el.dataset.dragKey) }
    },
    onTap: (el) => dropIn(el.dataset.dragKey),
  })

  useOnShow('adding', () => {
    if (banner) {
      setRound(0)
      build()
    }
    say('put them in the basket')
  })

  return (
    <LessonScreen id="adding">
      <ScreenTop title="adding up" onHome={() => show('home')} />

      <div className="stage">
        <div className="buddy-row">
          <Buddy svgRef={buddyRef} />
          <Bubble />
        </div>

        <div className="sum-chip">{`${ROUNDS[round].a} + ${ROUNDS[round].b}`}</div>

        <div className="piles" ref={pilesRef}>
          <div className="pile">
            {keys.a
              .filter((key) => !basket.includes(key))
              .map((key) => (
                <button key={key} className="blk" data-drag-key={key} aria-label="block" />
              ))}
          </div>
          <div className="pile">
            {keys.b
              .filter((key) => !basket.includes(key))
              .map((key) => (
                <button key={key} className="blk pile-b" data-drag-key={key} aria-label="block" />
              ))}
          </div>
        </div>

        <div className="basket">
          <div className="basket-in">
            {bundle && <div className="bundle">10</div>}
            {basket.map((key) => (
              <button
                key={key}
                className={[
                  'blk',
                  key.startsWith('b-') ? 'pile-b' : '',
                  flash[key] === 'landing' ? 'landing' : '',
                  merging ? 'merging' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                data-drag-key={key}
                aria-label="block in the basket"
              />
            ))}
          </div>
          <div className="basket-num" ref={basketNum}>
            {count}
          </div>
        </div>

        <div className={`carry-chip${bundle ? ' show' : ''}`}>
          {bundle ? `1 ten + ${count - 10}` : ''}
        </div>

        <FinishBanner
          open={banner}
          title="thirteen"
          subtitle="a whole ten, and three more"
          onAgain={() => {
            setRound(0)
            build()
          }}
          onHome={() => show('home')}
        />
      </div>
    </LessonScreen>
  )
}
