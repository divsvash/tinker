/* Which houses a kid has finished, kept in localStorage so it survives a
   reload. Version 3 renamed three houses, so the old list is migrated. */

export const STORAGE_KEY = 'tinkertown.done.v3'
const LEGACY_KEY = 'tinkertown.done.v2'
const RENAMED = { game: 'desk', save: 'saving', add: 'adding' }

function read(storage, key) {
  try {
    const raw = storage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

function write(storage, key, ids) {
  try {
    storage.setItem(key, JSON.stringify(ids))
  } catch {
    /* private mode, or storage turned off: keep it in memory for this visit */
  }
}

export function createProgressStore(storage = globalThis.localStorage) {
  function load() {
    const current = read(storage, STORAGE_KEY)
    if (current.length) return new Set(current)
    const migrated = [...new Set(read(storage, LEGACY_KEY).map((id) => RENAMED[id] ?? id))]
    if (migrated.length) write(storage, STORAGE_KEY, migrated)
    return new Set(migrated)
  }

  let done = load()

  return {
    ids: () => [...done],
    has: (id) => done.has(id),
    mark(id) {
      if (done.has(id)) return false
      done.add(id)
      write(storage, STORAGE_KEY, [...done])
      return true
    },
    reset() {
      done = new Set()
      write(storage, STORAGE_KEY, [])
    },
  }
}
