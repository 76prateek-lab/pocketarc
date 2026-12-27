import { BackupPanel } from '@/components/saves/BackupPanel'
import { GameSaves } from '@/components/saves/GameSaves'
import { StorageSummary } from '@/components/saves/StorageSummary'
import { ButtonLink, EmptyState, Skeleton } from '@/components/ui'
import { useGames } from '@/hooks/useGames'
import { routes } from '@/routes/routes'
import styles from './SavesPage.module.css'
import { usePageTitle } from '@/hooks/usePageTitle'

export function SavesPage() {
  usePageTitle('Saves')
  const games = useGames()
  const recent = games && [...games].sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0) || a.title.localeCompare(b.title))
  return <main className={styles.page}>
    <header><h1 className="display-large">Saves</h1><p>Your saves and games stay in this browser. Nothing is uploaded.</p></header>
    <StorageSummary gameCount={games?.length ?? 0}/>
    <section className={styles.games} aria-labelledby="games-heading">
      <h2 id="games-heading" className="display-medium">By game</h2>
      {!recent ? <Skeleton height={160}/> : recent.length ? <div>{recent.map((game) => <GameSaves key={game.id} game={game}/>)}</div> : <EmptyState title="Nothing saved yet" description="Add a game and play it. Its saves show up here." actions={<ButtonLink to={routes.shelf}>Go to the shelf</ButtonLink>}/>}
    </section>
    <BackupPanel/>
  </main>
}
