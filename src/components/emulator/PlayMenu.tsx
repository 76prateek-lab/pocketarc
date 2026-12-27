import { useState, type ReactNode } from 'react'
import { Camera, ChevronRight, Download, Gamepad2, ListChecks, LogOut, Maximize, Play, RotateCcw, Save, Settings, Zap, type LucideIcon } from 'lucide-react'
import { Button, Dialog } from '@/components/ui'
import type { PlayMode } from '@/hooks/usePlaySize'
import type { PlaySession, Speed } from '@/hooks/usePlaySession'
import { formatKey } from '@/input/formatKey'
import { routes } from '@/routes/routes'
import { KeyboardLegend } from './KeyboardLegend'
import styles from './PlayTray.module.css'

type Props = { mode: PlayMode; session: PlaySession; hasQuickSave: boolean; onCheats: () => void; onToggleSize: () => void }

export function PlayMenu({ hasQuickSave, mode, onCheats, onToggleSize, session }: Props) {
  const [restartOpen, setRestartOpen] = useState(false)
  const { active, keyboard } = session
  const controller = session.inputManager?.snapshot().controllerName
  /** Does it, then goes back to the game. */
  const then = (action: () => unknown) => () => { void action(); session.closeTray() }
  return <div className={styles.menu}>
    <Button variant="play" size="large" onClick={() => session.closeTray(true)}><Play size={18} fill="currentColor" aria-hidden="true"/>Resume</Button>
    <Group label="Saves">
      <Row icon={Zap} label="Quick save" hint={formatKey(keyboard.QUICK_SAVE)} disabled={!active} onClick={then(session.quickSave)}/>
      <Row icon={Download} label="Quick load" hint={formatKey(keyboard.QUICK_LOAD)} disabled={!active || !hasQuickSave} onClick={then(session.quickLoad)}/>
      <Row icon={Save} label="Save slots" onClick={() => session.showTray('slots')}><ChevronRight size={18} aria-hidden="true"/></Row>
      <Row icon={Camera} label="Take screenshot" disabled={!active} onClick={then(session.screenshot)}/>
    </Group>
    <Group label="Sound and speed">
      <label className={styles.setting}><span>Volume</span><input aria-label="Volume" type="range" min="0" max="1" step="0.05" value={session.volume} onChange={(event) => session.setVolume(Number(event.target.value))}/><output>{Math.round(session.volume * 100)}%</output></label>
      <div className={styles.setting} role="group" aria-label="Speed"><span aria-hidden="true">Speed</span><div className={styles.speeds}>{([1, 2, 4] as Speed[]).map((ratio) => <button key={ratio} type="button" aria-pressed={session.speed === ratio} aria-label={`${ratio} times speed`} onClick={() => session.setSpeed(ratio)}>{ratio}x</button>)}</div></div>
    </Group>
    <Group label="Game">
      <Row icon={Maximize} label={mode === 'fill' ? 'Back to handheld' : 'Full screen'} hint={formatKey(keyboard.FULLSCREEN)} onClick={then(onToggleSize)}/>
      <KeyboardLegend mapping={keyboard} className={styles.row}/>
      <Row icon={ListChecks} label="Cheats" onClick={onCheats}/>
      <Row icon={Settings} label="Leave and change controls" onClick={() => void session.exit(routes.settings)}/>
    </Group>
    <Group label="Leave">
      <Row icon={RotateCcw} label="Restart game" disabled={!active} onClick={() => session.confirmRestart ? setRestartOpen(true) : session.restart()}/>
      <Row icon={LogOut} label="Exit to shelf" onClick={() => void session.exit()}/>
    </Group>
    {controller && <p className={styles.controller}><Gamepad2 size={16} aria-hidden="true"/>{controller}</p>}
    <Dialog open={restartOpen} onClose={() => setRestartOpen(false)} title="Restart game?" description="It starts again from its cartridge save. Anything since then is lost." footer={<><Button variant="ghost" onClick={() => setRestartOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => { setRestartOpen(false); session.restart() }}>Restart game</Button></>}><p>Make a quick save first if you want to come back to this moment.</p></Dialog>
  </div>
}

function Group({ children, label }: { children: ReactNode; label: string }) { return <div className={styles.group} role="group" aria-label={label}>{children}</div> }

function Row({ children, disabled, hint, icon: Icon, label, onClick }: { children?: ReactNode; disabled?: boolean; hint?: string; icon: LucideIcon; label: string; onClick: () => void }) {
  return <button type="button" className={styles.row} disabled={disabled} onClick={onClick}><Icon size={18} aria-hidden="true"/><span>{label}</span>{hint && <kbd aria-hidden="true">{hint}</kbd>}{children}</button>
}
