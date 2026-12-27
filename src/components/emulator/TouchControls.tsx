import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { TouchKey, TOUCH_KEY_SIZES } from '@/components/hardware'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { vibrateInput } from '@/input/haptics'
import type { GameAction } from '@/input/inputTypes'
import type { InputManager } from '@/input/InputManager'
import { estimateDeck, fitTouchKeys, type TouchDeck } from '@/input/touchFit'
import { SMALL_PHONE, TOUCH_CONTROL_IDS, type NormalizedControlPosition, type TouchControlId, type TouchOrientation } from '@/input/touchLayout'
import styles from './TouchControls.module.css'

export function TouchControls({ manager }: { manager: InputManager }) {
  const { haptics, showTouchControls, touchLayouts, touchOpacity, touchSize } = manager.snapshot().settings
  const orientation = useOrientation(); const smallPhone = useMediaQuery(SMALL_PHONE)
  const [area, deck] = useDeck(orientation, showTouchControls)
  const { layout, size } = fitTouchKeys(touchLayouts[orientation], orientation, touchSize, smallPhone, deck)
  const onAction = (action: GameAction, pressed: boolean, pointerId: number) => { if (pressed) vibrateInput(haptics); manager.touch(action, pressed, pointerId) }
  if (!showTouchControls) return null
  return <section ref={area} className={styles.controls} style={{ '--touch-opacity': touchOpacity } as CSSProperties} aria-label="Touch game controls" data-orientation={orientation}>
    {TOUCH_CONTROL_IDS.map((id) => <div key={id} className={styles.positioned} style={positionStyle(id, layout[id], size)} data-control={id}><TouchKey id={id} onAction={onAction}/></div>)}
  </section>
}

function positionStyle(id: TouchControlId, position: NormalizedControlPosition, globalScale: number): CSSProperties { const scale = position.scale * globalScale; return { '--control-x': `${position.x * 100}%`, '--control-y': `${position.y * 100}%`, '--control-scale': scale, '--half-width': `${TOUCH_KEY_SIZES[id][0] * scale / 2}px`, '--half-height': `${TOUCH_KEY_SIZES[id][1] * scale / 2}px` } as CSSProperties }
/** The real space for the keys, notches included. The style sheet repeats its safe edges as padding so they can be read here. */
function useDeck(orientation: TouchOrientation, shown: boolean) {
  const area = useRef<HTMLElement>(null)
  const [measured, setMeasured] = useState<{ orientation: TouchOrientation; deck: TouchDeck }>()
  useLayoutEffect(() => {
    const element = area.current; if (!element) return
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element; if (!width || !height) return
      const style = getComputedStyle(element); const edge = (value: string) => Number.parseFloat(value) || 0
      setMeasured({ orientation, deck: { width, height, top: edge(style.paddingTop), right: edge(style.paddingRight), bottom: edge(style.paddingBottom), left: edge(style.paddingLeft) } })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure); observer.observe(element); return () => observer.disconnect()
  }, [orientation, shown])
  return [area, measured?.orientation === orientation ? measured.deck : estimateDeck(orientation)] as const
}
function useOrientation(): TouchOrientation {
  const read = (): TouchOrientation => window.matchMedia('(orientation: landscape)').matches ? 'landscape' : 'portrait'
  const [orientation, setOrientation] = useState<TouchOrientation>(read)
  useEffect(() => { const query = window.matchMedia('(orientation: landscape)'); const update = () => setOrientation(read()); query.addEventListener('change', update); window.addEventListener('resize', update); return () => { query.removeEventListener('change', update); window.removeEventListener('resize', update) } }, [])
  return orientation
}
