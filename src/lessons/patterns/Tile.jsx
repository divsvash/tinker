import { SHAPES } from '../shapes/shapesData.js'

const byShape = (shape) => SHAPES.find((item) => item.id === shape)

/** One shape in a pattern, in the colour the pattern asked for. */
export function Tile({ item }) {
  const shape = byShape(item.shape)
  if (!shape) return null
  const Tag = shape.tag
  return (
    <span className="tile">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g className="body" fill={item.color}>
          <Tag {...shape.attrs} />
        </g>
      </svg>
    </span>
  )
}
