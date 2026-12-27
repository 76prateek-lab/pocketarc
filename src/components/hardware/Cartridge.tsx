import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import styles from './Cartridge.module.css'

export type CartridgeProps = {
  title: string
  /** Address of the label picture. If it is missing or fails, the title is printed instead. */
  src?: string
  /** Drawn label art, used instead of `src`. */
  art?: ReactNode
  /** Width in pixels. Without it the cartridge scales with the surrounding font size, 12em wide. */
  width?: number
  /** The game is in the handheld, so its place on the shelf shows as used. */
  inHandheld?: boolean
  className?: string
} & ({ onSelect?: () => void; to?: never } | { to?: string; onSelect?: never })

/** A game. A button with `onSelect`, a link with `to`, otherwise a picture. */
export function Cartridge({ art, className, inHandheld, onSelect, src, title, to, width }: CartridgeProps) {
  const classes = clsx(styles.cartridge, (onSelect || to) && styles.pressable, inHandheld && styles.used, className)
  const style = width ? { fontSize: `${width / 12}px` } : undefined
  const label = <CartridgeLabel title={title} src={src} art={art}/>
  if (onSelect) return <button type="button" className={classes} style={style} aria-label={title} aria-pressed={Boolean(inHandheld)} onClick={onSelect}>{label}</button>
  if (to) return <Link to={to} className={classes} style={style} aria-label={inHandheld ? `${title}, in the handheld` : title}>{label}</Link>
  return <span className={classes} style={style} role="img" aria-label={title}>{label}</span>
}

const TONES = [styles.tide, styles.bone, styles.dark]

function CartridgeLabel({ art, src, title }: Pick<CartridgeProps, 'art' | 'src' | 'title'>) {
  const [failedSrc, setFailedSrc] = useState<string>()
  if (art) return <span className={styles.label} aria-hidden="true">{art}</span>
  if (src && failedSrc !== src) return <span className={styles.label} aria-hidden="true"><img src={src} alt="" draggable={false} onError={() => setFailedSrc(src)}/></span>
  const tone = TONES[[...title].reduce((sum, letter) => sum + (letter.codePointAt(0) ?? 0), 0) % TONES.length]
  return <span className={clsx(styles.label, styles.printed, tone)} aria-hidden="true"><span>{title}</span></span>
}
