import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const RouterContext = createContext({ screen: 'home', show: () => {} })

const readHash = (known) => {
  const id = window.location.hash.replace('#', '') || 'home'
  return !known || known.includes(id) ? id : 'home'
}

/** Which screen is showing, and how to move between them. The hash keeps a
    deep link working, so a refresh lands back in the same house. */
export function RouterProvider({ children, initial, screens }) {
  const [screen, setScreen] = useState(() => initial || readHash(screens))

  const show = useCallback((id) => {
    setScreen(id)
    try {
      if (window.location.hash !== `#${id}`) window.history.replaceState(null, '', `#${id}`)
    } catch {
      /* some embedded contexts refuse history changes; the town still works */
    }
  }, [screens])

  useEffect(() => {
    const onHash = () => setScreen(readHash(screens))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.body.dataset.screen = screen
  }, [screen])

  const value = useMemo(() => ({ screen, show }), [screen, show])
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export const useRouter = () => useContext(RouterContext)
