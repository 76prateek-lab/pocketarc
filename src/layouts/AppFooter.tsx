import { Link } from 'react-router-dom'
import { BrandMark } from '@/components/brand/BrandMark'
import { routes } from '@/routes/routes'
import { PoweredBy } from './PoweredBy'
import styles from './AppLayout.module.css'

export function AppFooter() {
  return <footer className={styles.footer}><div>
    <div className={styles.identity}>
      <Link className={styles.brand} to={routes.shelf} aria-label="PocketArc footer"><BrandMark size={26}/><span>PocketArc</span></Link>
      <p>© {new Date().getFullYear()} · Personal and educational use only.</p>
    </div>
    <PoweredBy/>
    <nav aria-label="Footer navigation"><Link to={routes.about}>About</Link><Link to={routes.copyright}>Copyright</Link><Link to={routes.terms}>Terms</Link><Link to={routes.privacy}>Privacy</Link></nav>
  </div></footer>
}
