import { useEffect, useRef } from 'react'
import { burst } from '../lib/fx'
import { Button } from './Button.jsx'

/** The card that lands when a house is finished, with its own confetti. */
export function FinishBanner({ open, title, subtitle, onAgain, onHome, confetti = true }) {
  const box = useRef(null)

  useEffect(() => {
    if (!open || !confetti || !box.current) return undefined
    const rect = box.current.getBoundingClientRect()
    burst(rect.left + rect.width / 2, rect.top + rect.height * 0.25, { count: 30, spread: 240 })
    const timer = setTimeout(() => {
      burst(rect.left + rect.width * 0.25, rect.top + rect.height * 0.5, { count: 16, spread: 170 })
      burst(rect.left + rect.width * 0.75, rect.top + rect.height * 0.5, { count: 16, spread: 170 })
    }, 240)
    return () => clearTimeout(timer)
  }, [open, confetti])

  return (
    <div ref={box} className={`finish${open ? ' show' : ''}`} role="dialog" aria-label="all done">
      <h2>{title}</h2>
      <p>{subtitle}</p>
      <div className="finish-btns">
        <Button onClick={onAgain}>again</Button>
        <Button ghost onClick={onHome}>
          home
        </Button>
      </div>
    </div>
  )
}
