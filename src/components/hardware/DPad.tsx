import type { GameAction } from '@/input/inputTypes'
import type { TouchActionHandler } from '@/input/touch'
import { HardwareKey } from './HardwareKey'
import styles from './keys.module.css'

const ARMS: { action: GameAction; label: string; className: string; turn: number }[] = [
  { action: 'UP', label: 'Move up', className: styles.up, turn: 0 },
  { action: 'LEFT', label: 'Move left', className: styles.left, turn: -90 },
  { action: 'RIGHT', label: 'Move right', className: styles.right, turn: 90 },
  { action: 'DOWN', label: 'Move down', className: styles.down, turn: 180 },
]

export function DPad({ onAction, pointerOnly, pressed }: { onAction?: TouchActionHandler; pointerOnly?: boolean; pressed?: ReadonlySet<GameAction> }) {
  return <div className={styles.dpad} {...(onAction && !pointerOnly ? { role: 'group', 'aria-label': 'Directional controls' } : {})}>
    {ARMS.map(({ action, className, label, turn }) => <HardwareKey key={action} action={action} label={label} className={`${styles.arm} ${className}`} onAction={onAction} pointerOnly={pointerOnly} pressed={pressed?.has(action)}><svg viewBox="0 0 10 10" aria-hidden="true" style={{ rotate: `${turn}deg` }}><path d="M5 2 9 8H1z"/></svg></HardwareKey>)}
    <span className={styles.hub} aria-hidden="true"/>
  </div>
}
