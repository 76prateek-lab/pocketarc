import { useState } from 'react'
import { Cartridge, Handheld, HandheldMessage, TouchKey, type HandheldCartridge, type HandheldShell } from '@/components/hardware'
import { Button } from '@/components/ui'
import type { GameAction } from '@/input/inputTypes'
import { TOUCH_CONTROL_IDS } from '@/input/touchLayout'
import styles from './DesignSystemPreview.module.css'

const GAMES: HandheldCartridge[] = [
  { id: 'gba-tests', title: 'GBA Tests', src: '/catalog/covers/jsmolka-hello.svg' },
  { id: 'night-ferry', title: 'Night Ferry' },
  { id: 'brass-garden', title: 'Brass Garden' },
  { id: 'orbit-post', title: 'Orbit Post' },
  { id: 'long', title: 'The Lighthouse Keeper and the Very Long Winter' },
]
const SHELLS: { id: HandheldShell; name: string }[] = [{ id: 'graphite', name: 'Graphite' }, { id: 'bone', name: 'Bone' }, { id: 'tide', name: 'Tide' }]

export function HardwarePreview() {
  const [game, setGame] = useState<HandheldCartridge>()
  const [shell, setShell] = useState<HandheldShell>('graphite')
  const [pressed, setPressed] = useState<ReadonlySet<GameAction>>(new Set())
  const onAction = (action: GameAction, down: boolean) => setPressed((current) => { const next = new Set(current); if (down) next.add(action); else next.delete(action); return next })

  return <div className={styles.hardware}>
    <Handheld cartridge={game} shell={shell} pressed={pressed} onAction={onAction} serial="Preview unit">
      {pressed.size > 0 ? <HandheldMessage title={`Holding ${[...pressed].join(' + ')}`}/> : undefined}
    </Handheld>
    <div className={styles.row}>{SHELLS.map(({ id, name }) => <Button key={id} aria-pressed={shell === id} variant={shell === id ? 'secondary' : 'ghost'} onClick={() => setShell(id)}>{name}</Button>)}<Button variant="ghost" disabled={!game} onClick={() => setGame(undefined)}>Take out the cartridge</Button></div>
    <ul className={styles.cartridges}>{GAMES.map((item) => <li key={item.id}><Cartridge title={item.title} src={item.src} width={144} inHandheld={game?.id === item.id} onSelect={() => setGame(item)}/><span className="caption">{game?.id === item.id ? 'In the handheld' : item.title}</span></li>)}</ul>
    <div className={styles.touchKeys}>{TOUCH_CONTROL_IDS.map((id) => <TouchKey key={id} id={id} onAction={onAction}/>)}</div>
  </div>
}
