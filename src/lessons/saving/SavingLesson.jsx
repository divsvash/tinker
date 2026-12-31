import { useCallback, useEffect, useRef, useState } from 'react'
import { Buddy } from '../../components/Buddy.jsx'
import { Bubble } from '../../components/Bubble.jsx'
import { Button } from '../../components/Button.jsx'
import { FinishBanner } from '../../components/FinishBanner.jsx'
import { LessonScreen } from '../../components/LessonScreen.jsx'
import { ScreenTop } from '../../components/ScreenTop.jsx'
import { useBuddyMood } from '../../hooks/useBuddyMood.js'
import { useFlash } from '../../hooks/useFlash.js'
import { useOnShow } from '../../hooks/useOnShow.js'
import { sfx } from '../../lib/sound'
import { useProgress } from '../../state/ProgressContext.jsx'
import { useRouter } from '../../state/RouterContext.jsx'
import { useSpeech } from '../../state/SpeechContext.jsx'

const COLORS = ['#2f1a10', '#ff6a3d', '#12a89b', '#e5407a', '#7a63d8']

function flyToDrawer(image, sheet, slot) {
  const from = sheet.getBoundingClientRect()
  const to = slot.getBoundingClientRect()
  const size = Math.min(from.width * 0.5, 110)
  const ghost = document.createElement('div')
  ghost.className = 'save-fly'
  ghost.style.width = `${size}px`
  ghost.style.height = `${size}px`
  ghost.style.left = `${from.left + from.width / 2 - size / 2}px`
  ghost.style.top = `${from.top + from.height / 2 - size / 2}px`
  ghost.style.backgroundImage = `url(${image})`
  document.body.appendChild(ghost)
  const dx = to.left + to.height / 2 - (from.left + from.width / 2)
  const dy = to.top + to.height / 2 - (from.top + from.height / 2)
  ghost
    .animate(
      [
        { transform: 'translate(0,0) scale(1) rotate(-2deg)', opacity: 1 },
        { transform: `translate(${dx * 0.45}px,${dy * 0.35 - 46}px) scale(.58) rotate(9deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px,${dy}px) scale(.24) rotate(16deg)`, opacity: 0 },
      ],
      { duration: 720, easing: 'cubic-bezier(.42,.05,.4,1)' },
    )
    .addEventListener('finish', () => ghost.remove())
}

/** House three: draw something, save it, pull the plug, watch it come back. */
export function SavingLesson() {
  const { show } = useRouter()
  const { say } = useSpeech()
  const { markDone } = useProgress()
  const [buddyRef, mood] = useBuddyMood()

  const [saved, setSaved] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [banner, setBanner] = useState(false)
  const [flash, flashFor] = useFlash()

  const canvasRef = useRef(null)
  const sheetRef = useRef(null)
  const slotRef = useRef(null)
  const flashRef = useRef(null)
  const ctxRef = useRef(null)
  const drawing = useRef(false)
  const last = useRef(null)
  const strokes = useRef(0)
  const sized = useRef(false)
  const padShowsSaved = useRef(false)
  const finished = useRef(false)

  const clearPad = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = ctxRef.current
    if (!ctx || !canvas) return
    const rect = canvas.getBoundingClientRect()
    ctx.clearRect(0, 0, rect.width, rect.height)
  }, [])

  const drawSaved = useCallback(
    (image) => {
      if (!image || !ctxRef.current) return
      const img = new Image()
      img.onload = () => {
        const canvas = canvasRef.current
        const rect = canvas.getBoundingClientRect()
        ctxRef.current.clearRect(0, 0, rect.width, rect.height)
        ctxRef.current.drawImage(img, 0, 0, rect.width, rect.height)
      }
      img.src = image
    },
    [],
  )

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const width = Math.round(rect.width * dpr)
    const height = Math.round(rect.height * dpr)
    if (canvas.width === width && canvas.height === height) return
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctxRef.current = ctx
    sized.current = true
    if (padShowsSaved.current && saved) drawSaved(saved)
  }, [drawSaved, saved])

  const point = (event) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const onDown = (event) => {
    if (finished.current || !ctxRef.current) return
    event.preventDefault()
    drawing.current = true
    try {
      canvasRef.current.setPointerCapture(event.pointerId)
    } catch {
      /* not every browser needs capture for a canvas drag */
    }
    const ctx = ctxRef.current
    ctx.strokeStyle = COLORS[strokes.current % COLORS.length]
    last.current = point(event)
    ctx.beginPath()
    ctx.arc(last.current.x, last.current.y, 4.6, 0, 7)
    ctx.fillStyle = ctx.strokeStyle
    ctx.fill()
    setDirty(true)
    padShowsSaved.current = false
    sfx('tap')
  }

  const onMove = (event) => {
    if (!drawing.current) return
    const ctx = ctxRef.current
    const next = point(event)
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(next.x, next.y)
    ctx.stroke()
    last.current = next
  }

  const onUp = () => {
    if (!drawing.current) return
    drawing.current = false
    strokes.current += 1
  }

  const finish = useCallback(() => {
    finished.current = true
    markDone('saving')
    setBanner(true)
  }, [markDone])

  const save = () => {
    if (finished.current) return
    if (!dirty || !ctxRef.current) {
      sfx('tap')
      mood('oops')
      say('draw something first')
      return
    }
    const image = canvasRef.current.toDataURL('image/png')
    setSaved(image)
    setDirty(false)
    padShowsSaved.current = true
    flashFor('sheet', 'storing', 520)
    flyToDrawer(image, sheetRef.current, slotRef.current)
    sfx('right')
    mood('happy')
    say('saved in the drawer')
  }

  const power = () => {
    if (finished.current) return
    const flashEl = flashRef.current
    flashEl.classList.remove('on')
    void flashEl.getBoundingClientRect()
    flashEl.classList.add('on')
    flashFor('sheet', 'zap', 520)
    sfx('drop')
    setTimeout(() => {
      clearPad()
      padShowsSaved.current = false
      if (dirty || !saved) {
        setDirty(false)
        sfx('wrong')
        mood('oops')
        say(saved ? 'that one was never saved' : 'gone! you never saved it')
        return
      }
      drawSaved(saved)
      padShowsSaved.current = true
      sfx('win')
      mood('happy')
      say('it came back!')
      setTimeout(finish, 420)
    }, 400)
  }

  const reset = useCallback(() => {
    finished.current = false
    setSaved(null)
    setDirty(false)
    padShowsSaved.current = false
    strokes.current = 0
    clearPad()
    setBanner(false)
    say('draw something')
  }, [clearPad, say])

  useOnShow('saving', () => {
    if (finished.current) reset()
    setTimeout(setupCanvas, 30)
    setTimeout(() => {
      if (!sized.current) setupCanvas()
      say(dirty || saved ? 'save it, or try the power' : 'draw something')
    }, 220)
  })

  useEffect(() => {
    const onResize = () => setTimeout(setupCanvas, 120)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [setupCanvas])

  return (
    <LessonScreen id="saving">
      <ScreenTop title="saving stuff" onHome={() => show('home')} />

      <div className="stage">
        <div className="buddy-row">
          <Buddy svgRef={buddyRef} />
          <Bubble />
        </div>

        <div className="save-board">
          <div className={`sheet${flash.sheet ? ` ${flash.sheet}` : ''}`} ref={sheetRef}>
            <canvas
              id="pad"
              ref={canvasRef}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            />
            <div className="sheet-tag">my-drawing</div>
          </div>
        </div>

        <div className="save-tools">
          <Button onClick={save}>save</Button>
          <Button ghost onClick={power}>
            power off
          </Button>
        </div>

        <div className="drawer">
          <span className="drawer-label">drawer</span>
          <div className="drawer-slot" ref={slotRef}>
            {saved ? (
              <div className="drawer-thumb" style={{ backgroundImage: `url(${saved})` }} />
            ) : (
              <span className="drawer-empty">nothing saved yet</span>
            )}
          </div>
        </div>

        <FinishBanner
          open={banner}
          title="it came back"
          subtitle="saving kept it safe"
          onAgain={reset}
          onHome={() => show('home')}
        />
      </div>
      <div className="power-flash" ref={flashRef} />
    </LessonScreen>
  )
}
