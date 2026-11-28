/**
 * Small localStorage-backed store with a React-friendly subscribe/get interface.
 * Bad data never crashes the app: it is copied to "<key>.backup" and replaced
 * with whatever can be recovered.
 */
export function createStore({ key, fallback, sanitize }) {
  let cache
  let issue = null
  let loaded = false
  const listeners = new Set()
  const emit = () => listeners.forEach((fn) => fn())

  function load() {
    loaded = true
    issue = null
    let raw = null
    try {
      raw = window.localStorage.getItem(key)
    } catch {
      issue = 'Browser storage is unavailable, so changes will not be kept after you close this tab.'
      cache = fallback
      return
    }
    if (raw === null) {
      cache = fallback
      return
    }
    try {
      const { value, dropped } = sanitize(JSON.parse(raw))
      cache = value
      if (dropped) throw new Error('partially invalid')
    } catch (error) {
      if (error.message !== 'partially invalid') cache = fallback
      issue = 'Some stored data could not be read and was skipped. A backup copy was kept in this browser.'
      try {
        window.localStorage.setItem(`${key}.backup`, raw)
      } catch {
        // Nothing more can be done if the backup cannot be written.
      }
    }
  }

  const get = () => {
    if (!loaded) load()
    return cache
  }

  /** Returns true when the value was persisted. With keepOnFailure the value is still held in memory. */
  function set(next, { keepOnFailure = false } = {}) {
    let saved = true
    try {
      if (next === null) window.localStorage.removeItem(key)
      else window.localStorage.setItem(key, JSON.stringify(next))
    } catch {
      saved = false
    }
    if (saved || keepOnFailure) {
      loaded = true
      cache = next
      emit()
    }
    return saved
  }

  function subscribe(listener) {
    listeners.add(listener)
    const onStorage = (event) => {
      if (event.key === key || event.key === null) {
        load()
        listener()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  return { get, set, subscribe, getIssue: () => (get(), issue) }
}
