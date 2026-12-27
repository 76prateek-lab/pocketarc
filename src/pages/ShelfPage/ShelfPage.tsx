import { useDeferredValue, useMemo, useState, type ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { Cartridge } from '@/components/hardware'
import { sortGames, type LibrarySort } from '@/components/library/sortGames'
import { ImportList } from '@/components/shelf/ImportList'
import { InHandheld } from '@/components/shelf/InHandheld'
import { ShelfList } from '@/components/shelf/ShelfList'
import { ShelfToolbar } from '@/components/shelf/ShelfToolbar'
import { Button, Skeleton } from '@/components/ui'
import { useGameImport } from '@/hooks/useGameImport'
import { useGames } from '@/hooks/useGames'
import type { Game } from '@/types/game'
import styles from './ShelfPage.module.css'
import { usePageTitle } from '@/hooks/usePageTitle'

export function ShelfPage({ games: providedGames }: { games?: Game[] }) {
  usePageTitle('Shelf')
  const storedGames = useGames()
  const games = providedGames ?? storedGames
  const { dragging, dropProps, importFiles, imports, inputRef, pickFiles } = useGameImport()

  return <main className={styles.page} aria-busy={games === undefined || undefined} {...dropProps}>
    <h1 className="visually-hidden">Shelf</h1>
    <input ref={inputRef} hidden type="file" accept=".gba" multiple onChange={(event) => void importFiles(event.target.files)}/>
    {games === undefined ? <ShelfSkeleton/> : games.length === 0
      ? <EmptyShelf onAdd={pickFiles} imports={<ImportList imports={imports}/>}/>
      : <FullShelf games={games} onAdd={pickFiles} imports={<ImportList imports={imports}/>}/>}
    {dragging && <div className={styles.drop}><p>Drop .gba files to add them to your shelf</p></div>}
  </main>
}

function FullShelf({ games, imports, onAdd }: { games: Game[]; imports: ReactNode; onAdd: () => void }) {
  const [query, setQuery] = useState('')
  const needle = useDeferredValue(query).trim().toLocaleLowerCase()
  const [sort, setSort] = useState<LibrarySort>('recently-played')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const current = useMemo(() => currentGame(games), [games])
  const visible = useMemo(() => sortGames(games.filter((game) => !needle || game.title.toLocaleLowerCase().includes(needle) || game.fileName.toLocaleLowerCase().includes(needle)), sort), [games, needle, sort])

  return <>
    <InHandheld key={current.id} game={current}/>
    <section className={styles.shelf}>
      <ShelfToolbar count={games.length} query={query} sort={sort} view={view} onQueryChange={setQuery} onSortChange={setSort} onViewChange={setView} onAdd={onAdd}/>
      {imports}
      {visible.length > 0
        ? <ShelfList games={visible} view={view} inHandheldId={current.id} onAdd={needle ? undefined : onAdd}/>
        : <div className={styles.none}><h3>No game matches “{query.trim()}”</h3><p>Try another title or file name.</p><Button onClick={() => setQuery('')}>Clear search</Button></div>}
    </section>
  </>
}

function EmptyShelf({ imports, onAdd }: { imports: ReactNode; onAdd: () => void }) {
  return <section className={styles.empty}>
    <div className={styles.emptyArt} aria-hidden="true"><Cartridge title="Your first game" width={168}/></div>
    <h2 className="display-large">Your shelf is empty</h2>
    <p>Add a .gba file you own, or drop one anywhere on this page. It stays here and is never uploaded.</p>
    <Button size="large" onClick={onAdd}><Plus size={18} aria-hidden="true"/>Add a game</Button>
    {imports}
  </section>
}

function ShelfSkeleton() {
  return <div className={styles.skeleton} aria-label="Loading your shelf"><Skeleton height={360}/><Skeleton width={260} height={36}/><div>{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} height={196}/>)}</div></div>
}

/** The last game played. Before any play, a game already on this device comes before one to download. */
function currentGame(games: Game[]) {
  const [latest] = sortGames(games, 'recently-played')
  return latest.lastPlayedAt ? latest : games.find((game) => game.source !== 'bundled') ?? latest
}
