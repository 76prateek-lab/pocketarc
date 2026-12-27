export type PlaySize = 'handheld' | 'fill'
const KEY = 'pocketarc-play-size'

/** Whether the game was last played in the handheld or filling the window. */
export function readPlaySize(): PlaySize {
  try { return localStorage.getItem(KEY) === 'fill' ? 'fill' : 'handheld' } catch { return 'handheld' }
}
export function rememberPlaySize(size: PlaySize) {
  try { localStorage.setItem(KEY, size) } catch { /* Private windows may refuse storage; the choice then lasts for this visit. */ }
}
