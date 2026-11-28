// The app was renamed. Copies anything saved under the earlier name, once, without overwriting.
const EARLIER = 'lapworth.'
const KEYS = ['estimates', 'draft', 'preferences', 'rates']

try {
  for (const key of KEYS) {
    const old = window.localStorage.getItem(EARLIER + key)
    if (old === null) continue
    if (window.localStorage.getItem(`resalerig.${key}`) === null) window.localStorage.setItem(`resalerig.${key}`, old)
    window.localStorage.removeItem(EARLIER + key)
  }
} catch {
  // Storage is blocked or full: the old entries stay where they are.
}
