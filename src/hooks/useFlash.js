import { useCallback, useEffect, useRef, useState } from 'react'

/** A class that appears on a key for a moment: "hit", "nope", "psst". */
export function useFlash() {
  const [classes, setClasses] = useState({})
  const timers = useRef(new Map())

  const flashFor = useCallback((key, className, ms = 420) => {
    setClasses((current) => ({ ...current, [key]: className }))
    clearTimeout(timers.current.get(key))
    timers.current.set(
      key,
      setTimeout(() => {
        setClasses((current) => {
          if (current[key] !== className) return current
          const next = { ...current }
          delete next[key]
          return next
        })
      }, ms),
    )
  }, [])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  return [classes, flashFor]
}
