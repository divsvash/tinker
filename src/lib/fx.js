/* Confetti and rings, drawn on the fixed layer above everything else. */

const COLORS = ['#ff6a3d', '#ffc53d', '#12a89b', '#e5407a', '#3fae52', '#fff4dd']

let root = null

export function attachFxLayer(element) {
  root = element
}

function layer() {
  if (!root) root = document.getElementById('fx')
  return root
}

const between = (low, high) => low + Math.random() * (high - low)
const anyOf = (list) => list[Math.floor(Math.random() * list.length)]

export function burst(x, y, { count = 16, spread = 150, colors, angle = 0 } = {}) {
  const parent = layer()
  if (!parent) return
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('div')
    bit.className = 'bit'
    const size = between(6, 13)
    const wide = Math.random() < 0.5
    bit.style.width = `${wide ? size * 1.6 : size * 0.7}px`
    bit.style.height = `${size}px`
    bit.style.background = colors ? anyOf(colors) : anyOf(COLORS)
    bit.style.left = '0'
    bit.style.top = '0'
    bit.style.opacity = '1'
    parent.appendChild(bit)

    const heading = between(-Math.PI * 0.92, -Math.PI * 0.08) + angle
    const distance = between(spread * 0.4, spread)
    const dx = Math.cos(heading) * distance
    const dy = Math.sin(heading) * distance
    const fall = between(60, 150)
    const spin = between(-540, 540)
    const duration = between(700, 1150)

    bit
      .animate(
        [
          { transform: `translate(${x}px,${y}px) rotate(0deg) scale(1)`, opacity: 1 },
          {
            transform: `translate(${x + dx}px,${y + dy}px) rotate(${spin * 0.6}deg) scale(1)`,
            opacity: 1,
            offset: 0.45,
          },
          {
            transform: `translate(${x + dx * 1.15}px,${y + dy + fall}px) rotate(${spin}deg) scale(.85)`,
            opacity: 0,
          },
        ],
        { duration, easing: 'cubic-bezier(.2,.7,.4,1)' },
      )
      .addEventListener('finish', () => bit.remove())
  }
}

export function ring(x, y, color = '#2f1a10') {
  const parent = layer()
  if (!parent) return
  const dot = document.createElement('div')
  dot.className = 'ring'
  dot.style.width = dot.style.height = '12px'
  dot.style.borderColor = color
  dot.style.left = `${x - 6}px`
  dot.style.top = `${y - 6}px`
  parent.appendChild(dot)
  dot
    .animate(
      [
        { transform: 'scale(.4)', opacity: 1 },
        { transform: 'scale(6)', opacity: 0 },
      ],
      { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' },
    )
    .addEventListener('finish', () => dot.remove())
}
