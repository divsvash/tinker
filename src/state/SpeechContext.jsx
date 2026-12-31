import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const SpeechContext = createContext({ text: '', version: 0, say: () => {} })

/** One line of speech for the buddy. Every bubble shows the latest line, the
    way the single-file build wrote to all of them at once. */
export function SpeechProvider({ children, initial = 'pick a place to poke' }) {
  const [message, setMessage] = useState({ text: initial, version: 0 })

  const say = useCallback((text) => {
    setMessage((current) => ({ text, version: current.version + 1 }))
  }, [])

  const value = useMemo(() => ({ ...message, say }), [message, say])
  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>
}

export const useSpeech = () => useContext(SpeechContext)
