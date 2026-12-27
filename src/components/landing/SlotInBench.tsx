import { useEffect, useState } from 'react'
import { Cartridge, Handheld, HandheldMessage, type HandheldShell } from '@/components/hardware'
import type { GameAction } from '@/input/inputTypes'
import { GameScene } from './GameScene'
import { SAMPLE_GAMES } from './sampleGames'
import styles from './SlotInBench.module.css'

const READING_MS = 700

/** The working hero: pick a cartridge and the handheld reads it. Left and Right on its D-pad change games too. */
export function SlotInBench({ shell }: { shell: HandheldShell }) {
  const [index, setIndex] = useState(0)
  const [reading, setReading] = useState(false)
  const game = SAMPLE_GAMES[index]

  useEffect(() => {
    if (!reading) return
    const timer = window.setTimeout(() => setReading(false), READING_MS)
    return () => window.clearTimeout(timer)
  }, [index, reading])

  const insert = (next: number) => {
    if (next === index) return
    setIndex(next)
    setReading(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }
  const onAction = (action: GameAction, pressed: boolean) => {
    if (!pressed || (action !== 'LEFT' && action !== 'RIGHT')) return
    insert((index + (action === 'RIGHT' ? 1 : SAMPLE_GAMES.length - 1)) % SAMPLE_GAMES.length)
  }

  return <section className={styles.bench} aria-label="Try the handheld">
    <div className={styles.stage}>
      <div className={styles.console}>
        <Handheld cartridge={game} shell={shell} onAction={onAction} pointerOnly label="Sample handheld">
          {reading ? <HandheldMessage title={`Reading ${game.title}`} reading/> : <GameScene src={game.screen} alt={game.scene}/>}
        </Handheld>
      </div>
      <ul className={styles.cartridges} aria-label="Sample cartridges">
        {SAMPLE_GAMES.map((item, position) => <li key={item.id}><Cartridge title={item.title} art={item.art} inHandheld={position === index} onSelect={() => insert(position)}/></li>)}
      </ul>
    </div>
    <p className={styles.caption}><strong>In the handheld: {game.title}.</strong> The games on this page are made-up samples.</p>
  </section>
}
