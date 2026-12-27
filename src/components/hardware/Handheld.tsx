import { useState, type ReactNode } from 'react'
import { BrandMark } from '@/components/brand/BrandMark'
import type { GameAction } from '@/input/inputTypes'
import type { TouchActionHandler } from '@/input/touch'
import type { ShellColor } from '@/types/settings'
import { Cartridge } from './Cartridge'
import { DPad } from './DPad'
import { HardwareKey } from './HardwareKey'
import keys from './keys.module.css'
import styles from './Handheld.module.css'

export type HandheldShell = ShellColor
export type HandheldCartridge = { id: string; title: string; src?: string; art?: ReactNode }

type HandheldProps = {
  /** What the 3:2 screen shows. Without it the screen explains what to do. */
  children?: ReactNode
  /** The game in the slot. Changing its `id` plays the slot-in motion. */
  cartridge?: HandheldCartridge
  shell?: HandheldShell
  label?: string
  /** Small print on the lower edge, such as playtime. */
  serial?: string
  /** Keys to show held down, whatever is holding them. */
  pressed?: ReadonlySet<GameAction>
  /** Makes the keys work. Without it they are part of the picture. */
  onAction?: TouchActionHandler
  /** Leaves the working keys out of the Tab order. The page must offer the same actions another way. */
  pointerOnly?: boolean
  /** Shows only the screen. Switching never remounts the children, so a running game carries on. */
  bare?: boolean
}

/**
 * The console. It fills its container's width and knows nothing about the
 * emulator: pass the game frame as children and send `onAction` to the input manager.
 */
export function Handheld({ bare = false, cartridge, children, label = 'PocketArc handheld', onAction, pointerOnly, pressed, serial, shell = 'graphite' }: HandheldProps) {
  const [slot, setSlot] = useState({ id: cartridge?.id, moved: false })
  if (slot.id !== cartridge?.id) setSlot({ id: cartridge?.id, moved: true })
  const key = (action: GameAction, name: string, className: string, print?: string) => !bare && <HardwareKey action={action} label={name} className={className} onAction={onAction} pointerOnly={pointerOnly} pressed={pressed?.has(action)}>{print && <span className={keys.letter}>{print}</span>}</HardwareKey>

  return <div className={styles.container}><div className={styles.handheld} data-shell={shell} data-bare={bare || undefined} role="group" aria-label={label}>
    {key('L', 'L', `${styles.shoulder} ${styles.leftShoulder}`)}{key('R', 'R', `${styles.shoulder} ${styles.rightShoulder}`)}
    {!bare && <div className={styles.slot} data-empty={!cartridge || undefined} aria-hidden="true">{cartridge && <span key={cartridge.id} className={slot.moved ? styles.slotIn : undefined}><Cartridge title={cartridge.title} src={cartridge.src} art={cartridge.art} className={styles.cartridge}/></span>}</div>}
    {!bare && <div className={styles.body}/>}
    <div className={styles.bezel}>
      <div className={styles.screen}>{children ?? <HandheldMessage title={cartridge ? cartridge.title : 'No cartridge'} detail={cartridge ? 'Ready to play' : 'Pick one to start'}/>}</div>
      {!bare && <div className={styles.plate} aria-hidden="true"><BrandMark/><span>PocketArc</span></div>}
    </div>
    {!bare && <div className={styles.dpad}><DPad onAction={onAction} pointerOnly={pointerOnly} pressed={pressed}/></div>}
    {key('B', 'B', `${keys.b} ${styles.b}`, 'B')}{key('A', 'A', `${keys.a} ${styles.a}`, 'A')}
    {!bare && <div className={`${styles.system} ${styles.select}`}>{key('SELECT', 'Select', styles.pill)}<span aria-hidden="true">Select</span></div>}
    {!bare && <div className={`${styles.system} ${styles.start}`}>{key('START', 'Start', styles.pill)}<span aria-hidden="true">Start</span></div>}
    {!bare && <div className={styles.grille}/>}
    {!bare && serial && <p className={styles.serial}>{serial}</p>}
  </div></div>
}

/** Text on the glass. `reading` adds the bar shown while a game loads. */
export function HandheldMessage({ detail, reading, title }: { title: string; detail?: string; reading?: boolean }) {
  return <div className={styles.message} role="status"><strong>{title}</strong>{detail && <span>{detail}</span>}{reading && <span className={styles.bar} aria-hidden="true"/>}</div>
}
