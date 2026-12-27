import { useState } from 'react'
import { Button, Dialog } from '@/components/ui'
import { gameRepository } from '@/storage/gameRepository'
import type { Game } from '@/types/game'

type Props = { game: Game; open: boolean; onClose: () => void; onDeleted?: () => void }

export function DeleteGameDialog({ game, onClose, onDeleted, open }: Props) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const close = () => { if (!deleting) { setError(''); onClose() } }
  async function remove() {
    setDeleting(true); setError('')
    try { await gameRepository.removeWithLocalData(game.id); onDeleted?.() }
    catch { setError('PocketArc could not delete this game. Nothing was removed. Try again.') }
    finally { setDeleting(false) }
  }
  return <Dialog open={open} onClose={close} title={`Delete ${game.title}?`} description="This removes the game file and everything saved with it from this device." footer={<><Button variant="ghost" disabled={deleting} onClick={close}>Cancel</Button><Button variant="danger" disabled={deleting} onClick={() => void remove()}>{deleting ? 'Deleting…' : 'Delete game'}</Button></>}>
    <p className="body">Its cartridge save, save slots, screenshots and cover go too. This cannot be undone.</p>
    {error && <p role="alert" style={{ marginTop: 'var(--space-3)', color: 'var(--danger)' }}>{error}</p>}
  </Dialog>
}
