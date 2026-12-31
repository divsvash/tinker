import { useCallback, useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { clamp } from '../lib/math'
import { createBody, hasArrived, stepSpring } from '../lib/spring'

const TAP_SLOP = 6
const SETTLE_EASE = 'cubic-bezier(.22,1.35,.4,1)'

/**
 * One drag for the whole town.
 *
 * Lifting an item freezes it in place, the spring follows the finger, and
 * letting go resolves through `onDrop`, which says what should happen:
 *
 *   { fly: { cx, cy }, then }  fly to a point, fade out, then run `then`
 *   { settle: commit }         run `commit`, then FLIP the item to its new spot
 *   { after }                  spring back home first, then run `after`
 *   nothing                    spring back home
 *
 * A press that never moves counts as a tap and calls `onTap`.
 *
 * Items that can move between parents need a `data-drag-key` so the settle
 * animation can find them again after React has re-rendered.
 */
export function useDragSpring({
  rootRef,
  itemSelector,
  targetSelector,
  placeholder = false,
  canStart,
  onPick,
  onTap,
  onDragMove,
  onDrop,
  tiltMax = 13,
  liftScale = 1.07,
}) {
  const options = useRef({})
  options.current = { canStart, onPick, onTap, onDragMove, onDrop, tiltMax, liftScale }

  const drag = useRef(null)
  const body = useRef(createBody())
  const frame = useRef(0)
  const last = useRef(0)
  const onDone = useRef(null)
  const busy = useRef(false)

  const paint = useCallback(() => {
    const current = drag.current
    if (!current) return
    const b = body.current
    current.el.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${b.tilt.toFixed(2)}deg) scale(${b.s.toFixed(3)})`
    current.el.style.opacity = String(b.op)
  }, [])

  const loop = useCallback(
    (now) => {
      const b = body.current
      const dt = Math.min(0.034, (now - last.current) / 1000) || 0.016
      last.current = now
      Object.assign(b, stepSpring(b, dt))

      if (b.mode === 'fly') {
        const far = Math.hypot(b.tx - b.x, b.ty - b.y)
        const near = clamp(1 - far / 260, 0, 1)
        b.op = 1 - near * 0.9
        b.ts = 1 - near * 0.72
      }

      paint()

      if ((b.mode === 'return' || b.mode === 'fly') && hasArrived(b)) {
        b.mode = null
        frame.current = 0
        const done = onDone.current
        onDone.current = null
        done?.()
        return
      }
      frame.current = requestAnimationFrame(loop)
    },
    [paint],
  )

  const run = useCallback(() => {
    if (frame.current) return
    last.current = performance.now()
    frame.current = requestAnimationFrame(loop)
  }, [loop])

  const stop = useCallback(() => {
    if (frame.current) cancelAnimationFrame(frame.current)
    frame.current = 0
  }, [])

  const restore = useCallback(() => {
    const current = drag.current
    if (!current) return
    const el = current.el
    el.classList.remove('lifted', 'dragging')
    el.style.width = ''
    el.style.height = ''
    el.style.transform = ''
    el.style.opacity = ''
    el.style.zIndex = ''
    if (current.ph && current.ph.parentNode) current.ph.parentNode.removeChild(current.ph)
    current.ph = null
  }, [])

  const lift = useCallback(
    (el, rect, pointer) => {
      const r = rect || el.getBoundingClientRect()
      let ph = null
      if (placeholder) {
        ph = document.createElement('div')
        ph.className = 'slot'
        ph.style.width = `${r.width}px`
        ph.style.height = `${r.height}px`
        el.parentNode.insertBefore(ph, el)
      }
      el.classList.add('lifted', 'dragging')
      el.classList.remove('picked')
      el.style.width = `${r.width}px`
      el.style.height = `${r.height}px`
      drag.current = {
        el,
        ph,
        key: el.dataset.dragKey || '',
        pid: pointer ? pointer.pointerId : null,
        grabDX: pointer ? pointer.clientX - r.left : 0,
        grabDY: pointer ? pointer.clientY - r.top : 0,
        downX: pointer ? pointer.clientX : 0,
        downY: pointer ? pointer.clientY : 0,
        moved: false,
      }
      body.current = createBody({ x: r.left, y: r.top, tx: r.left, ty: r.top, ts: liftScale })
      body.current.mode = 'drag'
      paint()
      run()
    },
    [liftScale, paint, placeholder, run],
  )

  const clear = useCallback(() => {
    restore()
    drag.current = null
    body.current.mode = null
    stop()
  }, [restore, stop])

  const returnHome = useCallback(
    (then) => {
      const current = drag.current
      if (!current) return
      const b = body.current
      const home = current.ph ? current.ph.getBoundingClientRect() : null
      b.mode = 'return'
      b.stiffness = 230
      b.damping = 18
      b.ts = 1
      b.op = 1
      b.ttilt = 0
      if (home) {
        b.tx = home.left
        b.ty = home.top
      }
      onDone.current = () => {
        restore()
        drag.current = null
        then?.()
      }
      run()
    },
    [restore, run],
  )

  const flyTo = useCallback(
    (cx, cy, then) => {
      const current = drag.current
      if (!current) return
      const b = body.current
      const rect = current.el.getBoundingClientRect()
      b.mode = 'fly'
      b.stiffness = 170
      b.damping = 20
      b.tx = cx - rect.width / 2
      b.ty = cy - rect.height / 2
      b.ttilt = clamp(Math.random() * 18 - 9, -9, 9)
      onDone.current = () => {
        busy.current = false
        then?.()
      }
      run()
    },
    [run],
  )

  const settle = useCallback(
    (commit) => {
      const current = drag.current
      if (!current) return
      const el = current.el
      const key = current.key
      const from = el.getBoundingClientRect()
      clear()
      flushSync(() => commit())
      const landed = key ? document.querySelector(`[data-drag-key="${key}"]`) : el
      busy.current = false
      if (!landed || !landed.isConnected) return
      const to = landed.getBoundingClientRect()
      const dx = from.left - to.left
      const dy = from.top - to.top
      if (Math.abs(dx) + Math.abs(dy) > 1.5) {
        landed.animate(
          [
            { transform: `translate(${dx}px,${dy}px) scale(1.07)` },
            { transform: 'translate(0,0) scale(1)' },
          ],
          { duration: 380, easing: SETTLE_EASE },
        )
      }
    },
    [clear],
  )

  /** Animate an item from wherever it is now to a point, without a finger. */
  const launch = useCallback(
    (el, cx, cy, then) => {
      if (busy.current || !el) return
      busy.current = true
      lift(el, null, null)
      flyTo(cx, cy, then)
    },
    [flyTo, lift],
  )

  const targetUnder = useCallback(
    (x, y) => {
      if (!targetSelector) return null
      const el = document.elementFromPoint(x, y)
      return el ? el.closest(targetSelector) : null
    },
    [targetSelector],
  )

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const onDown = (event) => {
      if (busy.current || drag.current || event.button === 2) return
      const el = event.target.closest?.(itemSelector)
      if (!el || !root.contains(el) || el.classList.contains('gone')) return
      if (options.current.canStart && options.current.canStart(el) === false) return
      event.preventDefault()
      try {
        el.setPointerCapture(event.pointerId)
      } catch {
        /* pointer capture is a nicety, not a requirement */
      }
      lift(el, null, event)
      options.current.onPick?.(el, event)
    }

    const onMove = (event) => {
      const current = drag.current
      if (!current || body.current.mode !== 'drag' || event.pointerId !== current.pid) return
      const b = body.current
      b.tx = event.clientX - current.grabDX
      b.ty = event.clientY - current.grabDY
      b.ttilt = clamp(b.vx * 0.02, -tiltMax, tiltMax)
      if (
        Math.abs(event.clientX - current.downX) > TAP_SLOP ||
        Math.abs(event.clientY - current.downY) > TAP_SLOP
      ) {
        current.moved = true
      }
      if (current.moved) {
        options.current.onDragMove?.(current.el, { x: event.clientX, y: event.clientY }, targetUnder(event.clientX, event.clientY))
      }
    }

    const onUp = (event) => {
      const current = drag.current
      if (!current || body.current.mode !== 'drag' || event.pointerId !== current.pid) return
      const el = current.el
      const point = { x: event.clientX, y: event.clientY }
      const target = current.moved ? targetUnder(point.x, point.y) : null
      const moved = current.moved
      busy.current = true

      if (!moved) {
        returnHome(() => {
          busy.current = false
          options.current.onTap?.(el)
        })
        return
      }

      const plan = options.current.onDrop?.(el, target, point)
      if (plan && plan.settle) {
        settle(plan.settle)
        return
      }
      if (plan && plan.fly) {
        flyTo(plan.fly.cx, plan.fly.cy, plan.then)
        return
      }
      returnHome(() => {
        busy.current = false
        plan?.after?.()
      })
    }

    root.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      root.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      stop()
    }
  }, [flyTo, itemSelector, lift, returnHome, rootRef, settle, stop, targetUnder, tiltMax])

  /** Run a change and FLIP the items that moved because of it. */
  const flipItems = useCallback(
    (selector, mutate) => {
      const root = rootRef.current
      if (!root) {
        flushSync(() => mutate())
        return
      }
      const items = [...root.querySelectorAll(selector)].filter(
        (el) => !el.classList.contains('dragging') && !el.classList.contains('lifted'),
      )
      const before = items.map((el) => el.getBoundingClientRect())
      flushSync(() => mutate())
      items.forEach((el, i) => {
        if (!el.isConnected) return
        const after = el.getBoundingClientRect()
        const dx = before[i].left - after.left
        const dy = before[i].top - after.top
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }], {
            duration: 340,
            easing: 'cubic-bezier(.2,.9,.3,1.1)',
          })
        }
      })
    },
    [rootRef],
  )

  const removePlaceholder = useCallback(() => {
    const current = drag.current
    if (current?.ph?.parentNode) current.ph.parentNode.removeChild(current.ph)
    if (current) current.ph = null
  }, [])

  return { busy, launch, flipItems, removePlaceholder }
}
