import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Download, FileUp } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { SaveSlot } from '@/components/emulator/SaveSlot'
import { GameCartridge } from '@/components/library/GameCartridge'
import { Button, Dialog } from '@/components/ui'
import { useNormalSave, useSaveStates } from '@/hooks/useSaves'
import { routes, savesAnchor } from '@/routes/routes'
import { exportSaveFile, importSaveFile } from '@/services/saveFileService'
import { binarySize } from '@/storage/binary'
import { saveStateRepository } from '@/storage/saveStateRepository'
import type { Game } from '@/types/game'
import { formatBytes } from '@/utils/formatBytes'
import { formatMoment } from '@/utils/formatDate'
import styles from './Saves.module.css'

const SLOT_LABELS: Record<string, string> = { auto: 'Auto save', quick: 'Quick save' }
const slotLabel = (slot: string) => SLOT_LABELS[slot] ?? `Slot ${slot}`
const SLOT_ORDER = ['auto', 'quick', '1', '2', '3']

/** One game's cartridge save and its filled save slots. */
export function GameSaves({ game }: { game: Game }) {
  const save = useNormalSave(game.id)
  const states = [...useSaveStates(game.id)].sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot))
  const input = useRef<HTMLInputElement>(null)
  const [replacement, setReplacement] = useState<File>()
  const [notice, setNotice] = useState('')
  const section = useRef<HTMLElement>(null)
  const { hash } = useLocation()
  const anchor = savesAnchor(game.id)
  useEffect(() => { if (decodeURIComponent(hash.slice(1)) === anchor) section.current?.scrollIntoView({ block: 'start' }) }, [anchor, hash])

  async function run(action: () => Promise<unknown>, done: string) {
    try { await action(); setNotice(done) } catch (error) { setNotice(error instanceof Error ? error.message : 'That did not work. Try again.') }
  }
  const importFile = (file: File) => run(() => importSaveFile(game.id, file), 'Save imported.')
  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (save) setReplacement(file); else void importFile(file)
  }

  return <section ref={section} id={anchor} className={styles.game} aria-labelledby={`${anchor}-title`}>
    <div className={styles.gameHeader}>
      <GameCartridge game={game} className={styles.cartridge}/>
      <div className={styles.gameTitle}>
        <h3 id={`${anchor}-title`}><Link to={routes.game(game.id)}>{game.title}</Link></h3>
        <p>{save ? `Cartridge save, ${formatBytes(binarySize(save.data))}, updated ${formatMoment(save.updatedAt)}` : 'No cartridge save yet'}</p>
      </div>
      <div className={styles.actions}>
        <input ref={input} hidden type="file" accept=".sav,application/octet-stream" onChange={choose}/>
        <Button aria-label={`Import a .sav file for ${game.title}`} onClick={() => input.current?.click()}><FileUp size={18} aria-hidden="true"/>Import .sav</Button>
        {save && <Button aria-label={`Export the .sav file for ${game.title}`} onClick={() => void run(() => exportSaveFile(game.id, game.fileName), 'Save exported.')}><Download size={18} aria-hidden="true"/>Export .sav</Button>}
      </div>
    </div>
    {states.length > 0 && <ul className={styles.slots} aria-label={`Save slots for ${game.title}`}>{states.map((state) => <SaveSlot
      key={state.id} label={slotLabel(state.slot)} state={state}
      onRename={(record, name) => run(() => saveStateRepository.rename(record.id, name), 'Name saved.')}
      onDelete={(record) => run(() => saveStateRepository.delete(record.id), `${slotLabel(record.slot)} deleted.`)}
    />)}</ul>}
    {notice && <p className={styles.notice} role="status">{notice}</p>}
    <Dialog open={Boolean(replacement)} title="Replace the cartridge save?" description={`The save ${game.title} has now will be gone.`} onClose={() => setReplacement(undefined)} footer={<><Button variant="ghost" onClick={() => setReplacement(undefined)}>Cancel</Button><Button variant="danger" onClick={() => { if (replacement) void importFile(replacement); setReplacement(undefined) }}>Replace save</Button></>}><p>Export it first if you want to keep a copy.</p></Dialog>
  </section>
}
