import { Cartridge } from '@/components/hardware'
import { useCoverUrl } from '@/hooks/useCover'
import type { Game } from '@/types/game'

/** A game's cartridge with its cover as the label. */
export function GameCartridge({ className, game, inHandheld }: { className?: string; game: Game; inHandheld?: boolean }) {
  return <Cartridge className={className} title={game.title} src={useCoverUrl(game.coverId, game.coverUrl)} inHandheld={inHandheld}/>
}
