import { useSpeech } from '../state/SpeechContext.jsx'

/** The speech bubble. It re-mounts on every new line so the pop replays. */
export function Bubble({ small = false }) {
  const { text, version } = useSpeech()
  const classes = ['bubble', small ? 'small' : '', version > 0 ? 'pop' : ''].filter(Boolean).join(' ')

  return (
    <div key={version} className={classes} data-bubble="" aria-live="polite">
      {text}
    </div>
  )
}
