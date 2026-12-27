import { Link } from 'react-router-dom'
import { Handheld } from '@/components/hardware'
import { GameScene } from '@/components/landing/GameScene'
import { SAMPLE_GAMES } from '@/components/landing/sampleGames'
import { ButtonLink } from '@/components/ui'
import { useShell } from '@/hooks/useSettings'
import { routes } from '@/routes/routes'
import styles from './AboutPage.module.css'
import { usePageTitle } from '@/hooks/usePageTitle'

const [game] = SAMPLE_GAMES
const IS = ['A private shelf for games you are entitled to use', 'An app you can install and use offline', 'Playable with a keyboard, touch keys or a controller', 'An independent portfolio and educational project']
const IS_NOT = ['A marketplace, or a way to find games elsewhere', 'A cloud gaming or streaming service', 'An account, tracking or advertising service', 'An official Nintendo or rights-holder product']

export function AboutPage() {
  usePageTitle('About')
  return <main className={styles.page}>
    <section className={styles.hero}>
      <div><h1 className="display-large">A handheld that lives in your browser</h1><p>PocketArc keeps your Game Boy Advance games on a shelf, plays them, and remembers where you stopped. It is an independent project, made to see how good that can feel on the web.</p><ButtonLink to={routes.shelf}>Open your shelf</ButtonLink></div>
      <div aria-hidden="true"><Handheld shell={useShell()} cartridge={game}><GameScene src={game.screen}/></Handheld></div>
    </section>

    <section className={styles.section} aria-labelledby="private-heading">
      <h2 id="private-heading" className="display-medium">Private by design</h2>
      <div><p>Your games, saves, screenshots and settings stay in this browser. There is no account, no uploading, no analytics and no advertising. After the first visit it works without a connection.</p><p>Keeping your progress safe comes before new features. You can export any save, or back everything up to one file.</p><Link to={routes.privacy}>How privacy works</Link></div>
    </section>

    <section className={styles.section} aria-labelledby="inside-heading">
      <h2 id="inside-heading" className="display-medium">What is inside</h2>
      <div><p>PocketArc does not emulate the console itself. mGBA does that, running through EmulatorJS. PocketArc is everything around it: the shelf, the controls, saves, backups and offline use.</p><p>It is built with React, TypeScript, Vite, Dexie and Workbox, and tested with Playwright.</p></div>
    </section>

    <section className={styles.lists} aria-label="What PocketArc is and is not">
      <div><h2 className="display-medium">What it is</h2><ul>{IS.map((item) => <li key={item}>{item}</li>)}</ul></div>
      <div><h2 className="display-medium">What it is not</h2><ul>{IS_NOT.map((item) => <li key={item}>{item}</li>)}</ul></div>
    </section>

    <section className={styles.section} aria-labelledby="respect-heading">
      <h2 id="respect-heading" className="display-medium">Respect the work</h2>
      <div><p>PocketArc is for personal, non-commercial and educational use. Only add games you own or have permission to use, and do not pass on protected files.</p><Link to={routes.terms}>Read the Terms</Link><Link to={routes.copyright}>Copyright and disclaimer</Link></div>
    </section>
  </main>
}
