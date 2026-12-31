import { useRouter } from '../state/RouterContext.jsx'

/** The full-screen shell every house sits in. Screens stay mounted so a house
    keeps its state while the kid walks back to the street. */
export function LessonScreen({ id, children }) {
  const { screen } = useRouter()
  return (
    <section className={`screen${screen === id ? ' active' : ''}`} id={`screen-${id}`}>
      {children}
    </section>
  )
}
