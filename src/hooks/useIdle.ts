import { useEffect, useState } from 'react'

const IDLE_MS = 3_000

/** True after a few seconds without the pointer or Tab. The game's frame has its own window, so it is watched too. */
export function useIdle(active: boolean, frame?: Window) {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if (!active) return
    let timer = window.setTimeout(() => setIdle(true), IDLE_MS)
    const wake = () => { setIdle(false); window.clearTimeout(timer); timer = window.setTimeout(() => setIdle(true), IDLE_MS) }
    const key = (event: KeyboardEvent) => { if (event.key === 'Tab') wake() }
    const targets = frame ? [window, frame] : [window]
    for (const target of targets) { target.addEventListener('pointermove', wake); target.addEventListener('keydown', key) }
    return () => {
      window.clearTimeout(timer); setIdle(false)
      for (const target of targets) { target.removeEventListener('pointermove', wake); target.removeEventListener('keydown', key) }
    }
  }, [active, frame])
  return active && idle
}
