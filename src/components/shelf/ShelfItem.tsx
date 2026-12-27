import { useId } from 'react'
import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GameCartridge } from '@/components/library/GameCartridge'
import { GameMenu } from '@/components/library/GameMenu'
import { routes } from '@/routes/routes'
import type { Game } from '@/types/game'
import { formatLastPlayed } from '@/utils/formatDate'
import { formatDuration } from '@/utils/formatDuration'
import styles from './Shelf.module.css'

export function ShelfItem({ game, inHandheld }: { game: Game; inHandheld: boolean }) {
  const id = useId()
  const played = game.lastPlayedAt ? `${formatDuration(game.totalPlayTimeMs)}, ${formatLastPlayed(game.lastPlayedAt)}` : 'Not played yet'
  return <li className={styles.item}>
    <Link to={routes.game(game.id)} className={styles.link} aria-labelledby={`${id}-title`} aria-describedby={`${id}-meta`}>
      <div className={styles.place} aria-hidden="true"><GameCartridge game={game} inHandheld={inHandheld} className={styles.cartridge}/></div>
      <div className={styles.details}>
        <h3 id={`${id}-title`}>{game.title}</h3>
        <span className={styles.meta} id={`${id}-meta`}>{game.favorite && <Star className={styles.star} size={13} fill="currentColor" role="img" aria-label="Favorite"/>}{inHandheld ? 'In the handheld' : played}</span>
      </div>
    </Link>
    <div className={styles.menu}><GameMenu game={game}/></div>
  </li>
}
