import { useCallback, useEffect, useState } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { isFullscreen, toggleFullscreen } from '@/services/fullscreenService'
import { readPlaySize, rememberPlaySize, type PlaySize } from '@/services/playSize'

/** Below this the shell's keys are too small, so the page becomes the console and uses touch keys. */
const ROOM_FOR_SHELL = '(hover: hover) and (pointer: fine) and (min-width: 760px) and (min-height: 480px)'

export type PlayMode = PlaySize | 'touch'

export function usePlaySize() {
  const roomForShell = useMediaQuery(ROOM_FOR_SHELL)
  const [size, setSize] = useState(readPlaySize)
  const choose = useCallback((next: PlaySize) => { setSize(next); rememberPlaySize(next) }, [])

  // Escape leaves the browser's full screen by itself; bring the shell back with it.
  useEffect(() => {
    const changed = () => { if (!isFullscreen()) choose('handheld') }
    const events = ['fullscreenchange', 'webkitfullscreenchange']
    for (const event of events) document.addEventListener(event, changed)
    return () => {
      for (const event of events) document.removeEventListener(event, changed)
      if (isFullscreen()) void toggleFullscreen(document.documentElement)
    }
  }, [choose])

  const toggle = useCallback(() => {
    // The whole document goes full screen, so menus and dialogs stay visible.
    if (!roomForShell) { void toggleFullscreen(document.documentElement); return }
    const next = size === 'fill' ? 'handheld' : 'fill'
    choose(next)
    if (isFullscreen() !== (next === 'fill')) void toggleFullscreen(document.documentElement)
  }, [choose, roomForShell, size])

  const mode: PlayMode = roomForShell ? size : 'touch'
  return { mode, toggle }
}
