/** Draws one shape from the shapes data, filled or as a cut-out. */
export function ShapeArt({ shape, className, filled = true }) {
  const Tag = shape.tag
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g className={className} fill={filled ? shape.color : 'none'}>
        <Tag {...shape.attrs} />
      </g>
    </svg>
  )
}
