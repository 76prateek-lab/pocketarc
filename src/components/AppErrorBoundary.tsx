import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/components/ui'
import styles from '@/pages/NotFoundPage/NotFoundPage.module.css'
import { routes } from '@/routes/routes'

/** Shown instead of a blank page when something breaks. Both ways out load the app afresh. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: unknown, info: ErrorInfo) { if (import.meta.env.DEV) console.error('The page stopped working.', error, info.componentStack) }
  render() {
    if (!this.state.failed) return this.props.children
    return <main className={styles.page} role="alert">
      <h1 className="display-large">Something went wrong</h1>
      <p>PocketArc had to stop. The games and saves on this device have not been removed. Reload the page to carry on.</p>
      <div><Button onClick={() => window.location.reload()}>Reload</Button> <Button variant="ghost" onClick={() => window.location.assign(routes.shelf)}>Go to your shelf</Button></div>
    </main>
  }
}
