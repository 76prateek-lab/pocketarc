import { Save } from 'lucide-react'
import { GameCartridge } from '@/components/library/GameCartridge'
import { GameMenu } from '@/components/library/GameMenu'
import { PlayButton } from '@/components/library/PlayButton'
import { ButtonLink } from '@/components/ui'
import { useCatalogInstall } from '@/hooks/useCatalogInstall'
import { useSaveStates, useScreenshots, useScreenshotUrl } from '@/hooks/useSaves'
import { useShell } from '@/hooks/useSettings'
import { gameSaves } from '@/routes/routes'
import type { Game } from '@/types/game'
import { formatBytes } from '@/utils/formatBytes'
import { formatMoment } from '@/utils/formatDate'
import { formatDuration } from '@/utils/formatDuration'
import styles from './InHandheld.module.css'

/** The game you were playing, waiting in the handheld. */
export function InHandheld({ game }: { game: Game }) {
  const download = useCatalogInstall(game)
  const states = useSaveStates(game.id)
  const autoSave = states.find((state) => state.slot === 'auto')
  const latest = useScreenshots(game.id).reduce<{ id: string; createdAt: number } | undefined>((newest, shot) => !newest || shot.createdAt > newest.createdAt ? shot : newest, undefined)
  const picture = useScreenshotUrl(latest?.id)
  const progress = download.needsInstall
    ? `Download it once, ${formatBytes(game.fileSize)}, and it stays on this device.`
    : game.lastPlayedAt
      ? `In the handheld. Last played ${formatMoment(game.lastPlayedAt)}, ${formatDuration(game.totalPlayTimeMs).toLocaleLowerCase()} in all.`
      : 'In the handheld. Not played yet.'

  return <section className={styles.panel} data-shell={useShell()} aria-labelledby="in-handheld">
    <span className={styles.peek} aria-hidden="true"><GameCartridge game={game} className={styles.cartridge}/></span>
    <div className={styles.body}>
      <div className={styles.bezel}><div className={styles.glass}>{picture
        ? <img src={picture} alt={`Last picture from ${game.title}`}/>
        : <p aria-hidden="true"><strong>{game.title}</strong><span>{download.needsInstall ? 'Not downloaded yet' : 'Ready to play'}</span></p>}</div></div>
      <div className={styles.info}>
        <h2 id="in-handheld" className="display-large">{game.title}</h2>
        <p>{progress}</p>
        {autoSave && !download.needsInstall && <p className={styles.note}>Continue starts from the game’s own cartridge save. To return to the auto save from {formatMoment(autoSave.updatedAt)}, load it from the play menu.</p>}
        <div className={styles.actions}>
          <PlayButton game={game} download={download}/>
          <ButtonLink variant="key" size="large" to={gameSaves(game.id)}><Save size={18} aria-hidden="true"/>Save slots</ButtonLink>
          <GameMenu game={game} label={`More actions for ${game.title}`}/>
        </div>
        {download.error && <p role="alert" className={styles.error}>{download.error}</p>}
      </div>
    </div>
  </section>
}
