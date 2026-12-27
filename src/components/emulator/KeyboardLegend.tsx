import { useState } from 'react'
import { Keyboard } from 'lucide-react'
import { Button, Dialog } from '@/components/ui'
import type { InputBinding, KeyboardMapping } from '@/input/inputTypes'
import { formatKey } from '@/input/formatKey'
import styles from './KeyboardLegend.module.css'

const GAME_CONTROLS: { action: InputBinding; label: string }[] = [
  { action: 'UP', label: 'Move up' },
  { action: 'DOWN', label: 'Move down' },
  { action: 'LEFT', label: 'Move left' },
  { action: 'RIGHT', label: 'Move right' },
  { action: 'A', label: 'A button' },
  { action: 'B', label: 'B button' },
  { action: 'L', label: 'L shoulder' },
  { action: 'R', label: 'R shoulder' },
  { action: 'START', label: 'Start' },
  { action: 'SELECT', label: 'Select' },
]

const SHORTCUTS: { action: InputBinding; label: string }[] = [
  { action: 'QUICK_SAVE', label: 'Quick save' },
  { action: 'QUICK_LOAD', label: 'Quick load' },
  { action: 'FAST_FORWARD', label: 'Fast forward, while held' },
  { action: 'PAUSE', label: 'Pause' },
  { action: 'FULLSCREEN', label: 'Full screen' },
  { action: 'MENU', label: 'Play menu' },
]

export function KeyboardLegend({ className, mapping }: { className?: string; mapping: KeyboardMapping }) {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)}><Keyboard size={18} aria-hidden="true"/><span>Keyboard keys</span></button>
    <Dialog open={open} onClose={() => setOpen(false)} title="Keyboard keys" description="The keys for this game, with any changes you made." footer={<Button onClick={() => setOpen(false)}>Done</Button>}>
      <div className={styles.content}>
        <LegendSection title="Game" entries={GAME_CONTROLS} mapping={mapping}/>
        <LegendSection title="Shortcuts" entries={SHORTCUTS} mapping={mapping}/>
        <p className={styles.hint}>Change them in Settings.</p>
      </div>
    </Dialog>
  </>
}

function LegendSection({ entries, mapping, title }: { entries: { action: InputBinding; label: string }[]; mapping: KeyboardMapping; title: string }) {
  return <section className={styles.section}><h3>{title}</h3><dl className={styles.keys}>{entries.map(({ action, label }) => <div key={action}><dt>{label}</dt><dd><kbd>{formatKey(mapping[action])}</kbd></dd></div>)}</dl></section>
}
