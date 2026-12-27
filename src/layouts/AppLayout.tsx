import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { AppHeader } from './AppHeader'
import { PwaNotifications } from '@/components/pwa/PwaNotifications'
import { LaunchLastGame } from './LaunchLastGame'
import styles from './AppLayout.module.css'
import { ScrollToTop } from './ScrollToTop'
import { ThemeController } from './ThemeController'
import { AppFooter } from './AppFooter'
import { MobileNavigation } from './MobileNavigation'

export function AppLayout() {
  return (
    <div className={styles.shell}>
      <ScrollToTop />
      <ThemeController />
      <LaunchLastGame />
      <a className={styles.skipLink} href="#main-content">Skip to content</a>
      <AppHeader />
      <div id="main-content" className={styles.content}><Suspense fallback={<main aria-busy="true" aria-label="Loading" />}><Outlet /></Suspense></div>
      <AppFooter />
      <MobileNavigation />
      <PwaNotifications />
    </div>
  )
}
