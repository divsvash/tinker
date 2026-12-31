import { useEffect } from 'react'
import { Backdrop } from './components/Backdrop.jsx'
import { FxLayer } from './components/FxLayer.jsx'
import { HomeScreen } from './home/HomeScreen.jsx'
import { LESSONS } from './lessons/registry.js'
import { unlockAudio } from './lib/sound'
import { ProgressProvider } from './state/ProgressContext.jsx'
import { RouterProvider } from './state/RouterContext.jsx'
import { SpeechProvider } from './state/SpeechContext.jsx'

const SCREENS = ['home', ...LESSONS.map((lesson) => lesson.id)]

/** Everything in town: the sky, the street, and one house per lesson. */
export default function App() {
  useEffect(() => {
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  return (
    <RouterProvider screens={SCREENS}>
      <ProgressProvider>
        <SpeechProvider>
          <Backdrop />
          <HomeScreen />
          {LESSONS.map(({ id, component: Lesson }) => (
            <Lesson key={id} />
          ))}
          <FxLayer />
        </SpeechProvider>
      </ProgressProvider>
    </RouterProvider>
  )
}
