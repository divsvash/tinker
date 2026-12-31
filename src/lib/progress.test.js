import { describe, expect, it } from 'vitest'
import { STORAGE_KEY, createProgressStore } from './progress.js'

function fakeStorage(seed = {}) {
  const data = { ...seed }
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value
    },
    dump: () => data,
  }
}

describe('createProgressStore', () => {
  it('remembers a finished house', () => {
    const storage = fakeStorage()
    const store = createProgressStore(storage)
    expect(store.has('desk')).toBe(false)
    expect(store.mark('desk')).toBe(true)
    expect(store.has('desk')).toBe(true)
    expect(JSON.parse(storage.dump()[STORAGE_KEY])).toEqual(['desk'])
  })

  it('does not count the same house twice', () => {
    const store = createProgressStore(fakeStorage())
    store.mark('quiz')
    expect(store.mark('quiz')).toBe(false)
    expect(store.ids()).toEqual(['quiz'])
  })

  it('reads what an earlier visit saved', () => {
    const store = createProgressStore(fakeStorage({ [STORAGE_KEY]: JSON.stringify(['bits', 'shapes']) }))
    expect(store.ids()).toEqual(['bits', 'shapes'])
  })

  it('migrates the names from the single-file build', () => {
    const storage = fakeStorage({ 'tinkertown.done.v2': JSON.stringify(['game', 'save', 'add', 'quiz']) })
    const store = createProgressStore(storage)
    expect(store.ids().sort()).toEqual(['adding', 'desk', 'quiz', 'saving'])
    expect(JSON.parse(storage.dump()[STORAGE_KEY]).sort()).toEqual(['adding', 'desk', 'quiz', 'saving'])
  })

  it('survives storage that refuses to work', () => {
    const storage = {
      getItem() {
        throw new Error('blocked')
      },
      setItem() {
        throw new Error('blocked')
      },
    }
    const store = createProgressStore(storage)
    expect(store.mark('desk')).toBe(true)
    expect(store.has('desk')).toBe(true)
  })

  it('clears everything on reset', () => {
    const storage = fakeStorage({ [STORAGE_KEY]: JSON.stringify(['desk']) })
    const store = createProgressStore(storage)
    store.reset()
    expect(store.ids()).toEqual([])
    expect(JSON.parse(storage.dump()[STORAGE_KEY])).toEqual([])
  })
})
