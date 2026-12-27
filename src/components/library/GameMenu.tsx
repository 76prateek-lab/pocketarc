import { useState } from 'react'
import { Info, MoreHorizontal, Pencil, Save, Star, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Dropdown } from '@/components/ui'
import { routes } from '@/routes/routes'
import { gameRepository } from '@/storage/gameRepository'
import type { Game } from '@/types/game'
import { DeleteGameDialog } from './DeleteGameDialog'
import { EditGameDialog } from './EditGameDialog'

export function GameMenu({ game, label = `Actions for ${game.title}` }: { game: Game; label?: string }) {
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  function toggleFavorite() {
    gameRepository.update(game.id, { favorite: !game.favorite }).catch((error: unknown) => { if (import.meta.env.DEV) console.error('The favorite could not be changed.', error) })
  }
  return <>
    <Dropdown label={label} trigger={<MoreHorizontal size={18}/>} items={[
      { label: 'Game details', icon: <Info size={16}/>, onSelect: () => navigate(routes.game(game.id)) },
      { label: game.favorite ? 'Remove favorite' : 'Favorite', icon: <Star size={16} fill={game.favorite ? 'currentColor' : 'none'}/>, onSelect: toggleFavorite },
      { label: 'Save slots', icon: <Save size={16}/>, onSelect: () => navigate(routes.saves) },
      { label: 'Edit details', icon: <Pencil size={16}/>, onSelect: () => setEditOpen(true) },
      { label: 'Delete game', icon: <Trash2 size={16}/>, onSelect: () => setDeleteOpen(true) },
    ]}/>
    <EditGameDialog game={game} open={editOpen} onClose={() => setEditOpen(false)}/>
    <DeleteGameDialog game={game} open={deleteOpen} onClose={() => setDeleteOpen(false)}/>
  </>
}
