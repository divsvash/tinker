export const clamp = (value, low, high) => (value < low ? low : value > high ? high : value)

export const rand = (low, high) => low + Math.random() * (high - low)

export const pick = (list) => list[Math.floor(Math.random() * list.length)]

/** A printable character for a byte value, or a dot when it is not one. */
export const charFor = (code) =>
  code >= 32 && code <= 126 ? String.fromCharCode(code) : '\u00b7'

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

export const numberWord = (n) => WORDS[n] ?? String(n)
