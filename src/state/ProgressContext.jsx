import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { createProgressStore } from '../lib/progress'

const ProgressContext = createContext({
  done: new Set(),
  ids: [],
  markDone: () => {},
  reset: () => {},
})

export function ProgressProvider({ children, store }) {
  const storeRef = useRef(null)
  if (!storeRef.current) storeRef.current = store || createProgressStore()

  const [ids, setIds] = useState(() => storeRef.current.ids())

  const markDone = useCallback((id) => {
    if (storeRef.current.mark(id)) setIds(storeRef.current.ids())
  }, [])

  const reset = useCallback(() => {
    storeRef.current.reset()
    setIds([])
  }, [])

  const value = useMemo(
    () => ({ done: new Set(ids), ids, markDone, reset }),
    [ids, markDone, reset],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export const useProgress = () => useContext(ProgressContext)
