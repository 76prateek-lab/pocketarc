import { LayoutGrid, List, Plus, Search } from 'lucide-react'
import { Button, IconButton, Input, Select } from '@/components/ui'
import type { LibrarySort } from '@/components/library/sortGames'
import styles from './ShelfToolbar.module.css'

type Props = {
  count: number
  query: string
  sort: LibrarySort
  view: 'grid' | 'list'
  onQueryChange: (value: string) => void
  onSortChange: (sort: LibrarySort) => void
  onViewChange: (view: 'grid' | 'list') => void
  onAdd: () => void
}

export function ShelfToolbar({ count, onAdd, onQueryChange, onSortChange, onViewChange, query, sort, view }: Props) {
  const total = `${count} ${count === 1 ? 'game' : 'games'}`
  return <div className={styles.toolbar}>
    <div className={styles.heading}><h2 className="display-medium">Your shelf</h2><span className={styles.count}>{total}</span></div>
    <div className={styles.search}><Search size={16} aria-hidden="true"/><Input enterKeyHint="search" label="Search games" labelHidden placeholder={`Search ${total}`} value={query} onChange={(event) => onQueryChange(event.target.value)}/></div>
    <div className={styles.sort}><Select label="Sort games" labelHidden value={sort} onChange={(event) => onSortChange(event.target.value as LibrarySort)}><option value="recently-played">Last played</option><option value="recently-added">Newest first</option><option value="a-z">A to Z</option><option value="most-played">Most played</option></Select></div>
    <div className={styles.view} role="group" aria-label="View"><IconButton label="Grid view" aria-pressed={view === 'grid'} onClick={() => onViewChange('grid')}><LayoutGrid size={18}/></IconButton><IconButton label="List view" aria-pressed={view === 'list'} onClick={() => onViewChange('list')}><List size={18}/></IconButton></div>
    <Button className={styles.add} onClick={onAdd}><Plus size={18} aria-hidden="true"/>Add a game</Button>
  </div>
}
