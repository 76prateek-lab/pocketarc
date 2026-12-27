import { Link, useLocation } from 'react-router-dom'
import { isCurrentPlace, navItems } from './navigation'
import styles from './AppLayout.module.css'

export function MobileNavigation() {
  const { pathname } = useLocation()
  return <nav className={styles.mobileNav} aria-label="Mobile navigation">{navItems.map(({ icon: Icon, label, to }) => <Link key={to} to={to} aria-current={isCurrentPlace(pathname, to) ? 'page' : undefined}><Icon size={20} aria-hidden="true"/>{label}</Link>)}</nav>
}
