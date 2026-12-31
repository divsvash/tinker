import { ICONS } from './icons.jsx'

export function Button({ ghost = false, className = '', children, ...rest }) {
  const classes = ['btn', ghost ? 'ghost' : '', className].filter(Boolean).join(' ')
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  )
}

export function BackButton({ onClick }) {
  return (
    <button className="back" aria-label="back home" onClick={onClick}>
      <span className="back-ico">{ICONS.back}</span>home
    </button>
  )
}
