import { Plus } from 'lucide-react'
import type { Game } from '@/types/game'
import { ShelfItem } from './ShelfItem'
import styles from './Shelf.module.css'

type Props = { games: Game[]; view: 'grid' | 'list'; inHandheldId?: string; onAdd?: () => void }

export function ShelfList({ games, inHandheldId, onAdd, view }: Props) {
  return <ul className={view === 'list' ? styles.list : styles.grid} aria-label="Games on your shelf">
    {games.map((game) => <ShelfItem key={game.id} game={game} inHandheld={game.id === inHandheldId}/>)}
    {onAdd && view === 'grid' && <li className={styles.item}><button type="button" className={styles.empty} onClick={onAdd}><Plus size={22} aria-hidden="true"/><span>Add a game</span></button></li>}
  </ul>
}
