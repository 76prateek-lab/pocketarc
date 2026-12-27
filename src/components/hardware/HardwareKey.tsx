import { useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import clsx from 'clsx'
import type { GameAction } from '@/input/inputTypes'
import { touchButtonHandlers, type TouchActionHandler } from '@/input/touch'
import styles from './keys.module.css'

/** Stands in for a pointer id when a focused key is held with Space or Enter. */
const KEYBOARD_POINTER = -1

type HardwareKeyProps = {
  action: GameAction
  label: string
  children?: ReactNode
  className?: string
  /** Shows the key held down, for example while its keyboard key is pressed. */
  pressed?: boolean
  /** Mouse and touch only, for a page that offers the same action another way. */
  pointerOnly?: boolean
  /** Without a handler the key is a picture: hidden from assistive technology and never focused. */
  onAction?: TouchActionHandler
}

export function HardwareKey({ action, children, className, label, onAction, pointerOnly, pressed }: HardwareKeyProps) {
  const held = useRef(false)
  const classes = clsx(styles.key, className)
  if (!onAction) return <span className={classes} aria-hidden="true" data-pressed={pressed || undefined}>{children}</span>

  const release = () => { if (held.current) { held.current = false; onAction(action, false, KEYBOARD_POINTER) } }
  // Stopping here keeps a focused key from also sending whatever the player mapped to Space or Enter.
  const keyDown = (event: KeyboardEvent) => {
    if (!isPressKey(event)) return
    event.preventDefault(); event.stopPropagation()
    if (!held.current) { held.current = true; onAction(action, true, KEYBOARD_POINTER) }
  }
  const keyUp = (event: KeyboardEvent) => { if (isPressKey(event) && held.current) { event.preventDefault(); event.stopPropagation(); release() } }

  return <button type="button" className={classes} aria-label={label} aria-hidden={pointerOnly || undefined} tabIndex={pointerOnly ? -1 : undefined} data-action={action} data-pressed={pressed || undefined} {...touchButtonHandlers(action, onAction)} onMouseDown={keepFocus} onKeyDown={keyDown} onKeyUp={keyUp} onBlur={release}>{children}</button>
}

const isPressKey = (event: KeyboardEvent) => event.key === ' ' || event.key === 'Enter'
/** Clicking a key must not focus it, or the next Enter would go to that key instead of the game. */
const keepFocus = (event: MouseEvent) => event.preventDefault()
