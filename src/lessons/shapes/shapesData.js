export const SHAPES = [
  { id: 'circle', color: '#ffc53d', tag: 'circle', attrs: { cx: 50, cy: 50, r: 41 } },
  { id: 'triangle', color: '#e5407a', tag: 'path', attrs: { d: 'M50 9 L92 86 H8 Z' } },
  { id: 'square', color: '#12a89b', tag: 'rect', attrs: { x: 11, y: 11, width: 78, height: 78, rx: 9 } },
  {
    id: 'star',
    color: '#3fae52',
    tag: 'path',
    attrs: { d: 'M50 8 l12.5 26.5 29 4 -21 20.5 5 29 -25.5 -13.5 -25.5 13.5 5 -29 -21 -20.5 29 -4 z' },
  },
]

export const FIT_WORDS = ['it fits!', 'snug', 'yes!']

export const shapeById = (id) => SHAPES.find((shape) => shape.id === id)
