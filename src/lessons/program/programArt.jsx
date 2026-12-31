/* Three small icons for the instruction buttons, drawn like the rest of town. */

const STROKE = { fill: 'none', stroke: '#2f1a10', strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' }

export const STEP_ICON = (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 38 V12" {...STROKE} />
    <path d="M14 22 L24 11 L34 22" {...STROKE} />
  </svg>
)

export const TURN_ICON = (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M34 38 V26 a8 8 0 0 0 -8 -8 H14" {...STROKE} />
    <path d="M21 11 L13 18 L21 25" {...STROKE} />
  </svg>
)

export const PICK_ICON = (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M17 27 V14 a3.4 3.4 0 0 1 6.8 0 v10" {...STROKE} />
    <path d="M23.8 24 v-4 a3.4 3.4 0 0 1 6.8 0 v4" {...STROKE} />
    <path d="M30.6 25 v-2 a3.4 3.4 0 0 1 6.8 0 v9 a9 9 0 0 1 -9 9 h-5 a9 9 0 0 1 -9 -9 v-6 l-3 -1 a3 3 0 0 1 2 -5" {...STROKE} />
  </svg>
)

export const ICON_FOR = { step: STEP_ICON, left: TURN_ICON, pick: PICK_ICON }

export const ARROWS = ['\u2191', '\u2192', '\u2193', '\u2190']
