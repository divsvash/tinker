import { BackButton } from './Button.jsx'

/** The row every house wears at the top: home, the house's name, a spacer. */
export function ScreenTop({ title, onHome }) {
  return (
    <div className="game-top">
      <BackButton onClick={onHome} />
      <h2 className="game-title">{title}</h2>
      <span className="spacer" aria-hidden="true" />
    </div>
  )
}
