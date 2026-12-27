import { ButtonLink } from '@/components/ui'
import { usePageTitle } from '@/hooks/usePageTitle'
import { routes } from '@/routes/routes'
import styles from './NotFoundPage.module.css'

export function NotFoundPage() {
  usePageTitle('Page not found')
  return <main className={styles.page}>
    <h1 className="display-large">There is no page here</h1>
    <p>The address may be mistyped, or the page may have moved. Your games and saves are fine.</p>
    <ButtonLink to={routes.shelf}>Go to your shelf</ButtonLink>
  </main>
}
