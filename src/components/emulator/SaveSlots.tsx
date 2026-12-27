import { useState } from 'react'
import { emulatorManager } from '@/emulator/EmulatorManager'
import type { PlaySession } from '@/hooks/usePlaySession'
import { useSaveStates } from '@/hooks/useSaves'
import { saveStateRepository, type SaveStateSlot } from '@/storage/saveStateRepository'
import { SaveSlot } from './SaveSlot'
import styles from './PlayTray.module.css'

const SLOTS: { slot: SaveStateSlot; label: string; name: string }[] = [
  { slot: 'auto', label: 'Auto save', name: 'Auto save' }, { slot: 'quick', label: 'Quick save', name: 'Quick Save' },
  { slot: '1', label: 'Slot 1', name: 'Slot 1' }, { slot: '2', label: 'Slot 2', name: 'Slot 2' }, { slot: '3', label: 'Slot 3', name: 'Slot 3' },
]

export function SaveSlots({ gameId, session }: { gameId: string; session: PlaySession }) {
  const states = useSaveStates(gameId)
  const [busy, setBusy] = useState(false)
  async function perform(action: () => Promise<unknown>, done: string) {
    setBusy(true)
    try { return await session.run(action(), done) } finally { setBusy(false) }
  }
  return <ul className={styles.slots}>{SLOTS.map(({ label, name, slot }) => <SaveSlot
    key={slot} label={label} busy={busy || !session.active} state={states.find((state) => state.slot === slot)}
    emptyNote={slot === 'auto' ? 'Made when you leave the game' : undefined}
    onSave={slot === 'auto' ? undefined : () => void perform(() => emulatorManager.saveState(slot, name), `${label} saved.`)}
    onLoad={(state) => void perform(() => emulatorManager.loadState(state.id), `${label} loaded.`).then((loaded) => { if (loaded) session.closeTray(true) })}
    onRename={(state, next) => perform(() => saveStateRepository.rename(state.id, next), 'Name saved.')}
    onDelete={(state) => perform(() => saveStateRepository.delete(state.id), `${label} deleted.`)}
  />)}</ul>
}
