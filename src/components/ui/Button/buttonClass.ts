import clsx from 'clsx'
import styles from '../primitives.module.css'

export type ButtonLook = {
  /** `play` starts a game: at most one per screen. `danger` loses data. `key` sits on hardware. */
  variant?: 'play' | 'secondary' | 'ghost' | 'danger' | 'key'
  size?: 'small' | 'medium' | 'large'
}

export function buttonClass({ size = 'medium', variant = 'secondary' }: ButtonLook, className?: string) {
  return clsx(styles.button, styles[`button${capitalize(variant)}`], styles[`button${capitalize(size)}`], className)
}

function capitalize(value: string) { return value[0].toUpperCase() + value.slice(1) }
