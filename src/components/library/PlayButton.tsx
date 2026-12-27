import { Download, Play } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui'
import type { useCatalogInstall } from '@/hooks/useCatalogInstall'
import { routes } from '@/routes/routes'
import type { Game } from '@/types/game'

type Props = { game: Game; download: ReturnType<typeof useCatalogInstall> }

/** The one ember press on the screen. */
export function PlayButton({ download, game }: Props) {
  if (download.needsInstall) return <Button variant="play" size="large" disabled={Boolean(download.stage)} onClick={() => void download.install()}><Download size={18} aria-hidden="true"/>{download.stage ? `${download.stage}…` : 'Download and play'}</Button>
  return <ButtonLink variant="play" size="large" to={routes.play(game.id)}><Play size={18} fill="currentColor" aria-hidden="true"/>{game.lastPlayedAt ? 'Continue' : 'Start playing'}</ButtonLink>
}
