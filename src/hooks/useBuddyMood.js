import { useCallback, useEffect, useRef } from 'react'

/** Puts a mood on the buddy for a moment: "happy", "oops", or none. */
export function useBuddyMood() {
  const ref = useRef(null)
  const timer = useRef(0)

  const mood = useCallback((name, ms = 650) => {
    const svg = ref.current
    if (!svg) return
    svg.classList.remove('happy', 'oops')
    if (!name) return
    void svg.getBoundingClientRect()
    svg.classList.add(name)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => svg.classList.remove(name), ms)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  return [ref, mood]
}
