import { ICONS } from '../components/icons.jsx'
import { HouseArt } from './houseArt.jsx'

export const TILTS = [-2.4, 1.8, -1.6, 2.6, -2, 1.4]

/** One clickable house on the street. */
export function HouseTile({ lesson, index, done, onOpen }) {
  const classes = ['building', done ? 'done' : '', lesson.locked ? 'locked' : ''].filter(Boolean).join(' ')

  return (
    <button
      className={classes}
      data-tile={lesson.id}
      style={{ '--tilt': `${TILTS[index % TILTS.length]}deg` }}
      aria-label={`${lesson.name}${done ? ', done' : ''}`}
      disabled={lesson.locked}
      onClick={() => onOpen(lesson.id)}
    >
      <span className="house-wrap">
        <HouseArt colour={lesson.colour} wall={lesson.wall} door={lesson.door} />
        <span className="b-icon">{ICONS[lesson.icon]}</span>
        {done ? <span className="done-badge">{ICONS.star}</span> : null}
        {lesson.locked ? <span className="lock-badge">{ICONS.lock}</span> : null}
      </span>
      <span className="b-label">{lesson.name}</span>
    </button>
  )
}
