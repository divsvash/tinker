import { useEffect, useRef } from 'react'
import { useRouter } from '../state/RouterContext.jsx'

/** Runs when the screen becomes the one showing, every time it comes back. */
export function useOnShow(id, handler) {
  const { screen } = useRouter()
  const latest = useRef(handler)
  latest.current = handler

  useEffect(() => {
    if (screen === id) latest.current()
  }, [screen, id])
}
