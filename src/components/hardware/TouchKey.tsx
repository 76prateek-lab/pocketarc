import type { GameAction } from '@/input/inputTypes'
import type { TouchActionHandler } from '@/input/touch'
import type { TouchControlId } from '@/input/touchLayout'
import { DPad } from './DPad'
import { HardwareKey } from './HardwareKey'
import styles from './keys.module.css'

const KEYS: Record<Exclude<TouchControlId, 'dpad'>, { action: GameAction; label: string; shape: string; print: string }> = {
  a: { action: 'A', label: 'A', shape: styles.a, print: styles.letter },
  b: { action: 'B', label: 'B', shape: styles.b, print: styles.letter },
  l: { action: 'L', label: 'L', shape: styles.shoulder, print: styles.letter },
  r: { action: 'R', label: 'R', shape: styles.shoulder, print: styles.letter },
  start: { action: 'START', label: 'Start', shape: styles.system, print: styles.word },
  select: { action: 'SELECT', label: 'Select', shape: styles.system, print: styles.word },
}

/** One on-screen control at its touch size. Without `onAction` it is only a picture, as in the layout editor. */
export function TouchKey({ id, onAction }: { id: TouchControlId; onAction?: TouchActionHandler }) {
  if (id === 'dpad') return <div className={styles.touch}><DPad onAction={onAction}/></div>
  const { action, label, print, shape } = KEYS[id]
  return <div className={styles.touch}><HardwareKey action={action} label={label} className={shape} onAction={onAction}><span className={print}>{label}</span></HardwareKey></div>
}
