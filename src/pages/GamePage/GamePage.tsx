import { useState } from 'react'
import { ArrowLeft, Pencil, Save, Settings, Star, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button, ButtonLink, Skeleton } from '@/components/ui'
import { ScreenshotGallery } from '@/components/game/ScreenshotGallery'
import { DeleteGameDialog } from '@/components/library/DeleteGameDialog'
import { EditGameDialog } from '@/components/library/EditGameDialog'
import { GameCartridge } from '@/components/library/GameCartridge'
import { PlayButton } from '@/components/library/PlayButton'
import { useCatalogInstall } from '@/hooks/useCatalogInstall'
import { useGame, useSaveStateCount } from '@/hooks/useGames'
import { useScreenshots } from '@/hooks/useSaves'
import { gameSaves, routes } from '@/routes/routes'
import { gameRepository } from '@/storage/gameRepository'
import type { Game } from '@/types/game'
import { formatBytes } from '@/utils/formatBytes'
import { formatLastPlayed } from '@/utils/formatDate'
import { formatDuration } from '@/utils/formatDuration'
import styles from './GamePage.module.css'
import { usePageTitle } from '@/hooks/usePageTitle'

export function GamePage({ game: providedGame }: { game?: Game }) {
  const { gameId } = useParams()
  const storedGame = useGame(providedGame ? undefined : gameId)
  const game = providedGame ?? storedGame
  usePageTitle(game === null ? 'Game not found' : game?.title)
  if (game === undefined) return <GamePageSkeleton/>
  if (!game) return <main className={styles.notFound}><h1 className="display-medium">Game not found</h1><p>It may have been deleted from this device.</p><ButtonLink to={routes.shelf}>Back to the shelf</ButtonLink></main>
  return <GameDetails game={game}/>
}

function GameDetails({ game }: { game: Game }) {
  const navigate = useNavigate()
  const slots = useSaveStateCount(game.id)
  const screenshots = useScreenshots(game.id)
  const download = useCatalogInstall(game)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [error, setError] = useState('')
  const about = [game.developer, game.releaseYear, game.genre?.join(', ')].filter(Boolean)

  function toggleFavorite() {
    setError('')
    gameRepository.update(game.id, { favorite: !game.favorite }).catch(() => setError('PocketArc could not change this favorite. Try again.'))
  }

  return <main className={styles.page}>
    <Link className={styles.back} to={routes.shelf}><ArrowLeft size={18} aria-hidden="true"/>Shelf</Link>
    <section className={styles.hero}>
      <GameCartridge game={game} className={styles.cartridge}/>
      <div className={styles.details}>
        <h1 className="display-large">{game.title}</h1>
        {about.length > 0 && <ul className={styles.about} aria-label="About this game">{about.map((fact) => <li key={fact}>{fact}</li>)}</ul>}
        {game.description && <p className={styles.description}>{game.description}</p>}
        <div className={styles.actions} role="group" aria-label="Game actions">
          <PlayButton game={game} download={download}/>
          <ButtonLink size="large" to={gameSaves(game.id)}><Save size={18} aria-hidden="true"/>Save slots</ButtonLink>
        </div>
        {(download.error || error) && <p role="alert" className={styles.error}>{download.error || error}</p>}
        <div className={styles.more}>
          <Button variant="ghost" aria-pressed={game.favorite} onClick={toggleFavorite}><Star size={18} aria-hidden="true" fill={game.favorite ? 'currentColor' : 'none'}/>Favorite</Button>
          <Button variant="ghost" onClick={() => setEditOpen(true)}><Pencil size={18} aria-hidden="true"/>Edit details</Button>
          <ButtonLink variant="ghost" to={routes.settings}><Settings size={18} aria-hidden="true"/>Settings</ButtonLink>
        </div>
      </div>
    </section>
    <section className={styles.section}>
      <h2 className="display-medium">On this device</h2>
      <dl className={styles.facts}>
        <Fact label="Time played" value={formatDuration(game.totalPlayTimeMs)}/>
        <Fact label="Last played" value={formatLastPlayed(game.lastPlayedAt)}/>
        <Fact label="Save slots used" value={`${slots} of 5`}/>
        <Fact label="Added" value={formatLastPlayed(game.addedAt)}/>
        <Fact label="Size" value={formatBytes(game.fileSize)}/>
        <Fact label="File" value={game.fileName}/>
      </dl>
    </section>
    <section className={styles.section}><h2 className="display-medium">Screenshots</h2><ScreenshotGallery gameTitle={game.title} screenshots={screenshots}/></section>
    <section className={styles.remove}><div><h2>Delete this game</h2><p>Removes the game file, its saves, save slots, screenshots and cover from this device.</p></div><Button variant="danger" onClick={() => setDeleteOpen(true)}><Trash2 size={18} aria-hidden="true"/>Delete game</Button></section>
    <EditGameDialog game={game} open={editOpen} onClose={() => setEditOpen(false)}/>
    <DeleteGameDialog game={game} open={deleteOpen} onClose={() => setDeleteOpen(false)} onDeleted={() => navigate(routes.shelf)}/>
  </main>
}

function Fact({ label, value }: { label: string; value: string }) { return <div><dt>{label}</dt><dd>{value}</dd></div> }

function GamePageSkeleton() { return <main className={styles.page} aria-busy="true" aria-label="Loading game"><Skeleton width={100} height={44}/><div className={styles.hero}><Skeleton height={340}/><div className={styles.skeleton}><Skeleton height={48}/><Skeleton width="70%" height={24}/><Skeleton width={220} height={56}/></div></div></main> }
