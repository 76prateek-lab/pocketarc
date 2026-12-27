import { useState } from 'react'
import { Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandMark } from '@/components/brand/BrandMark'
import type { HandheldShell } from '@/components/hardware'
import { PrivacySection, ShellsSection, StepsSection } from '@/components/landing/LandingSections'
import { SlotInBench } from '@/components/landing/SlotInBench'
import { ButtonLink } from '@/components/ui'
import { useShell } from '@/hooks/useSettings'
import { routes } from '@/routes/routes'
import { settingsService } from '@/services/settingsService'
import styles from './LandingPage.module.css'
import { usePageTitle } from '@/hooks/usePageTitle'

export function LandingPage() {
  usePageTitle(undefined)
  const saved = useShell()
  const [picked, setPicked] = useState<HandheldShell>()
  const shell = picked ?? saved
  /** The shell you pick here is the one you play in. If it cannot be kept, it still shows on this page. */
  function pickShell(next: HandheldShell) { setPicked(next); void settingsService.setShell(next).catch(() => undefined) }

  return <div className={styles.page}>
    <a className={styles.skipLink} href="#landing-content">Skip to content</a>
    <header className={styles.header}>
      <Link className={styles.brand} to={routes.landing} aria-label="PocketArc home"><BrandMark size={30}/><span>PocketArc</span></Link>
      <nav aria-label="Landing navigation"><a href="#how">How it works</a><a href="#privacy">Privacy</a><ButtonLink to={routes.shelf}>Open PocketArc</ButtonLink></nav>
    </header>

    <main id="landing-content">
      <section className={styles.hero} aria-labelledby="landing-heading">
        <h1 id="landing-heading" className="display-hero">Your GBA games, back in your pocket.</h1>
        <div className={styles.lead}>
          <p>Add the games you own, play them in your browser, and pick up where you left off. No account and no uploads.</p>
          <div className={styles.actions}><ButtonLink variant="play" size="large" to={routes.shelf}><Play size={18} fill="currentColor" aria-hidden="true"/>Start playing</ButtonLink><span>Or pick a cartridge to try the slot</span></div>
        </div>
      </section>
      <SlotInBench shell={shell}/>
      <StepsSection/>
      <PrivacySection/>
      <ShellsSection selected={shell} onSelect={pickShell}/>
    </main>

    <footer className={styles.footer}>
      <div className={styles.identity}><span className={styles.brand}><BrandMark size={26}/><span>PocketArc</span></span><p>© {new Date().getFullYear()} · Personal and educational use only.</p></div>
      <div className={styles.poweredBy} aria-label="Powered by 7SP" role="group"><span>Powered by</span><img src="/brand/7sp-mark.png" alt="7SP"/></div>
      <nav aria-label="Footer navigation"><Link to={routes.about}>About</Link><Link to={routes.copyright}>Copyright</Link><Link to={routes.terms}>Terms</Link><Link to={routes.privacy}>Privacy</Link></nav>
    </footer>
  </div>
}
