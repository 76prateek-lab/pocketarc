const SESSION_KEY = 'pocketgba-launch-last-checked'

/** True once per visit. "Open the last game" applies when the app opens, not when you come back to the shelf. */
export function claimLaunch() {
  if (sessionStorage.getItem(SESSION_KEY)) return false
  sessionStorage.setItem(SESSION_KEY, 'true')
  return true
}
