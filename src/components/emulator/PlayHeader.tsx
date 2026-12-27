import type { MouseEvent } from 'react'
import { Camera, Gamepad2, Maximize, Menu, Save, Volume2, VolumeX, X } from 'lucide-react'
import { Button, IconButton } from '@/components/ui'
import type { PlayMode } from '@/hooks/usePlaySize'
import type { PlaySession, TrayView } from '@/hooks/usePlaySession'
import styles from './PlayHeader.module.css'

type Props = { title: string; mode: PlayMode; idle: boolean; session: PlaySession; onToggleSize: () => void; onClick?: (event: MouseEvent) => void }

export function PlayHeader({ idle, mode, onClick, onToggleSize, session, title }: Props) {
  const toggle = (view: TrayView) => session.tray === view ? session.closeTray() : session.openTray(view)
  return <nav className={styles.header} aria-label="Gameplay controls" data-idle={idle || undefined} data-mode={mode} onClick={onClick}>
    <IconButton label="Exit game" onClick={() => void session.exit()}><X size={20}/></IconButton>
    <h1 className={styles.title}>{title}</h1>
    {mode !== 'touch' && <>
      <IconButton label={session.volume ? 'Mute' : 'Turn sound on'} onClick={session.toggleMute}>{session.volume ? <Volume2 size={20}/> : <VolumeX size={20}/>}</IconButton>
      <IconButton label="Take screenshot" disabled={!session.active} onClick={() => void session.screenshot()}><Camera size={20}/></IconButton>
      <Button onClick={() => toggle('slots')}><Save size={18} aria-hidden="true"/>Save slots</Button>
      <Button onClick={onToggleSize}>{mode === 'fill' ? <Gamepad2 size={18} aria-hidden="true"/> : <Maximize size={18} aria-hidden="true"/>}{mode === 'fill' ? 'Back to handheld' : 'Full screen'}</Button>
    </>}
    <IconButton label="Open play menu" aria-haspopup="dialog" aria-expanded={session.tray === 'menu'} onClick={() => toggle('menu')}><Menu size={20}/></IconButton>
  </nav>
}
