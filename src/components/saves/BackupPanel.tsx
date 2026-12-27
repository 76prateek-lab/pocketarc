import { useRef, useState } from 'react'
import { Download, FileUp, Trash2 } from 'lucide-react'
import { Button, Dialog, Input } from '@/components/ui'
import { backupService, downloadBackup, type BackupPreview, type BackupType } from '@/services/backupService'
import styles from './Saves.module.css'

const KINDS: { type: BackupType; label: string; detail: string }[] = [
  { type: 'save-only', label: 'Saves', detail: 'Cartridge saves, save slots, game details and settings.' },
  { type: 'full-metadata', label: 'Everything except the games', detail: 'Adds screenshots, covers and play time.' },
  { type: 'full-with-roms', label: 'Everything', detail: 'Adds the game files. It can be large. Keep it to yourself unless you have the right to share them.' },
]
const count = (amount: number, one: string, many = `${one}s`) => `${amount} ${amount === 1 ? one : many}`
const reason = (error: unknown, fallback: string) => error instanceof Error ? error.message : fallback

export function BackupPanel() {
  const file = useRef<HTMLInputElement>(null)
  const [kind, setKind] = useState<BackupType>('save-only')
  const [working, setWorking] = useState(false)
  const [notice, setNotice] = useState('')
  const [preview, setPreview] = useState<BackupPreview>()
  const [deleting, setDeleting] = useState(false)
  const [confirmation, setConfirmation] = useState('')

  async function run(action: () => Promise<string>, fallback: string) {
    setWorking(true); setNotice('')
    try { setNotice(await action()) } catch (error) { setNotice(reason(error, fallback)) } finally { setWorking(false) }
  }
  const download = () => run(async () => { downloadBackup(await backupService.create(kind), kind); return 'Backup downloaded.' }, 'The backup could not be made. Try again.')
  const open = (chosen?: File) => chosen && run(async () => { setPreview(await backupService.preview(chosen)); return '' }, 'That backup could not be read.')
  const restore = () => preview && run(async () => {
    const result = await backupService.restore(preview)
    setPreview(undefined)
    return `Restored ${count(result.saves, 'cartridge save')} and ${count(result.states, 'save slot')}.`
  }, 'Nothing was restored. What you had is unchanged.')
  const closeDelete = () => { setDeleting(false); setConfirmation('') }
  const deleteAll = () => run(async () => { await backupService.clearAll(); closeDelete(); return 'Everything PocketArc kept in this browser is deleted.' }, 'Your files could not be deleted. Try again.')
  const contents = preview && [
    ['Made', new Date(preview.manifest.createdAt).toLocaleString()], ['Games', preview.counts.games], ['Cartridge saves', preview.counts.saves], ['Save slots', preview.counts.states],
    ['Screenshots', preview.counts.screenshots], ['Cheats', preview.counts.cheats], ['Game files', preview.counts.roms],
  ] as const

  return <>
    <section className={styles.section} aria-labelledby="backup-heading">
      <div className={styles.intro}><h2 id="backup-heading" className="display-medium">Back up</h2><p>Clearing your browser clears PocketArc too. A backup is one file you keep somewhere safe.</p></div>
      <div className={styles.backup}>
        <fieldset disabled={working}><legend className="visually-hidden">What to back up</legend>{KINDS.map(({ detail, label, type }) => <label key={type}><input type="radio" name="backup" checked={kind === type} onChange={() => setKind(type)}/><span><strong>{label}</strong><span>{detail}</span></span></label>)}</fieldset>
        <div className={styles.actions}>
          <Button disabled={working} onClick={() => void download()}><Download size={18} aria-hidden="true"/>{working ? 'Working…' : 'Download backup'}</Button>
          <Button variant="ghost" disabled={working} onClick={() => file.current?.click()}><FileUp size={18} aria-hidden="true"/>Restore a backup</Button>
          <input ref={file} hidden type="file" accept=".zip,application/zip" onChange={(event) => { void open(event.target.files?.[0]); event.target.value = '' }}/>
        </div>
        {notice && <p className={styles.notice} role="status">{notice}</p>}
      </div>
    </section>
    <section className={styles.section} aria-labelledby="delete-heading">
      <div className={styles.intro}><h2 id="delete-heading" className="display-medium">Delete everything</h2><p>Removes every game, save, screenshot, cover and setting from this browser.</p></div>
      <div><Button variant="danger" onClick={() => setDeleting(true)}><Trash2 size={18} aria-hidden="true"/>Delete everything</Button></div>
    </section>
    <Dialog open={Boolean(preview)} title="Restore this backup?" description="Nothing changes until you press Restore." onClose={() => setPreview(undefined)} footer={<><Button variant="ghost" onClick={() => setPreview(undefined)}>Cancel</Button><Button disabled={working} onClick={() => void restore()}>Restore backup</Button></>}>
      <dl className={styles.rows}>{contents?.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {preview && (preview.conflicts.length ? <div className={styles.conflicts}><strong>Already on this device</strong>{preview.conflicts.map((conflict) => <p key={conflict}>{conflict}</p>)}</div> : <p className={styles.conflicts}>Nothing you have now will be replaced.</p>)}
      {notice && <p className={styles.notice} role="alert">{notice}</p>}
    </Dialog>
    <Dialog open={deleting} title="Delete everything?" description="Only a backup can bring it back." onClose={closeDelete} footer={<><Button variant="ghost" onClick={closeDelete}>Cancel</Button><Button variant="danger" disabled={confirmation !== 'DELETE' || working} onClick={() => void deleteAll()}>Delete everything</Button></>}><Input label="Type DELETE to confirm" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" autoCapitalize="characters"/></Dialog>
  </>
}
