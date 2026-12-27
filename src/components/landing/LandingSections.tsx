import { Upload } from 'lucide-react'
import { Cartridge, Handheld, type HandheldShell } from '@/components/hardware'
import { Button } from '@/components/ui'
import { GameScene } from './GameScene'
import { MothLanternArt } from './SampleArt'
import { SAMPLE_GAMES } from './sampleGames'
import styles from './LandingSections.module.css'

const [ferry, garden, orbit] = SAMPLE_GAMES

export function StepsSection() {
  return <section className={styles.steps} id="how" aria-labelledby="how-heading"><div className={styles.inner}>
    <h2 id="how-heading" className="display-large">Three steps, then you are playing</h2>
    <ol>
      <li><div className={styles.picture} aria-hidden="true"><div className={styles.empty}><Upload size={24} strokeWidth={1.75}/></div></div><h3 className="display-medium">Add</h3><p>Choose a .gba file you already have. PocketArc puts it in your library.</p></li>
      <li><div className={`${styles.picture} ${styles.cut}`} aria-hidden="true"><Cartridge title="Moth Lantern" art={<MothLanternArt/>}/><i/></div><h3 className="display-medium">Slot in</h3><p>Press it to play with a keyboard, a controller or touch keys sized for thumbs.</p></li>
      <li><div className={styles.picture} aria-hidden="true"><div className={styles.lens}><GameScene src={orbit.screen}/></div></div><h3 className="display-medium">Pick up later</h3><p>PocketArc saves your place when you leave. Three more slots are there for the hard parts.</p></li>
    </ol>
  </div></section>
}

const PROMISES = [
  { name: 'Games', detail: 'Stored in your browser. Never uploaded.' },
  { name: 'Saves', detail: 'Kept with the game. Export them any time.' },
  { name: 'Offline', detail: 'Works without a connection after the first visit.' },
  { name: 'Account', detail: 'There isn’t one.' },
]

export function PrivacySection() {
  return <section className={styles.privacy} id="privacy" aria-labelledby="privacy-heading"><div className={styles.inner}>
    <h2 id="privacy-heading" className="display-large">Everything stays on this device</h2>
    <dl>{PROMISES.map(({ detail, name }) => <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>)}</dl>
  </div></section>
}

const SHELLS: { id: HandheldShell; name: string; game: typeof ferry }[] = [
  { id: 'graphite', name: 'Graphite', game: ferry }, { id: 'bone', name: 'Bone', game: garden }, { id: 'tide', name: 'Tide', game: orbit },
]

export function ShellsSection({ onSelect, selected }: { selected: HandheldShell; onSelect: (shell: HandheldShell) => void }) {
  return <section className={styles.shells} aria-labelledby="shells-heading"><div className={styles.inner}>
    <h2 id="shells-heading" className="display-large">Three shells</h2>
    <p>Pick one and it is yours in the app too.</p>
    <ul>{SHELLS.map(({ game, id, name }) => <li key={id}>
      <div aria-hidden="true"><Handheld shell={id} cartridge={game}><GameScene src={game.screen}/></Handheld></div>
      <Button className={styles.shellButton} variant={selected === id ? 'secondary' : 'ghost'} aria-pressed={selected === id} onClick={() => onSelect(id)}>{name}</Button>
    </li>)}</ul>
  </div></section>
}
