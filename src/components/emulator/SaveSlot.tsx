import { useState } from 'react'
import { MoreHorizontal, Pencil, Save, Trash2 } from 'lucide-react'
import { Button, Dialog, Dropdown, Input } from '@/components/ui'
import { useScreenshotUrl } from '@/hooks/useSaves'
import type { SaveStateRecord } from '@/storage/schema'
import { formatMoment } from '@/utils/formatDate'
import styles from './SaveSlot.module.css'

type Props = {
  label: string
  state?: SaveStateRecord
  busy?: boolean
  /** What an empty slot says when it cannot be filled by hand. */
  emptyNote?: string
  /** Leave out where there is no running game to load it into. */
  onLoad?: (state: SaveStateRecord) => void
  /** Leave out for a slot that only PocketArc writes. */
  onSave?: () => void
  onRename: (state: SaveStateRecord, name: string) => Promise<unknown>
  onDelete: (state: SaveStateRecord) => Promise<unknown>
}

/** One save slot: a picture of the moment and when it was made. An empty one is its own save button. */
export function SaveSlot({ busy, emptyNote, label, onDelete, onLoad, onRename, onSave, state }: Props) {
  const picture = useScreenshotUrl(state?.screenshotId)
  const [asking, setAsking] = useState<'replace' | 'delete' | 'rename'>()
  const [name, setName] = useState('')
  const close = () => setAsking(undefined)

  if (!state) return onSave
    ? <li><button type="button" className={styles.slot} data-empty disabled={busy} onClick={onSave}><span className={styles.picture}><Save size={18} aria-hidden="true"/></span><span className={styles.text}><strong>{label}</strong><span>Empty. Save here</span></span></button></li>
    : <li className={styles.slot} data-empty><span className={styles.picture}/><span className={styles.text}><strong>{label}</strong><span>{emptyNote ?? 'Empty'}</span></span></li>

  const when = formatMoment(state.updatedAt)
  const named = state.name.toLocaleLowerCase() !== label.toLocaleLowerCase()
  const content = <>
      <span className={styles.picture}>{picture && <img src={picture} alt={`${label} picture`}/>}</span>
      <span className={styles.text}><strong>{named ? state.name : label}</strong><time dateTime={new Date(state.updatedAt).toISOString()}>{named ? `${label}, ${when}` : when[0].toLocaleUpperCase() + when.slice(1)}</time></span>
    </>
  return <li className={styles.slot} aria-label={label}>
    {onLoad ? <button type="button" className={styles.load} disabled={busy} aria-label={`Load ${label}`} onClick={() => onLoad(state)}>{content}</button> : <div className={styles.kept}>{content}</div>}
    <Dropdown label={`Actions for ${label}`} trigger={<MoreHorizontal size={18}/>} items={[
      ...(onSave ? [{ label: 'Replace with this moment', icon: <Save size={16}/>, disabled: busy, onSelect: () => setAsking('replace') }] : []),
      { label: 'Rename', icon: <Pencil size={16}/>, onSelect: () => { setName(state.name); setAsking('rename') } },
      { label: 'Delete save', icon: <Trash2 size={16}/>, onSelect: () => setAsking('delete') },
    ]}/>
    <Dialog open={asking === 'replace'} onClose={close} title={`Replace ${label}?`} description={`The save from ${when} will be gone.`} footer={<><Button variant="ghost" onClick={close}>Cancel</Button><Button variant="danger" onClick={() => { close(); onSave?.() }}>Replace save</Button></>}><p>This moment in the game takes its place.</p></Dialog>
    <Dialog open={asking === 'delete'} onClose={close} title={`Delete ${label}?`} description={`The save from ${when} will be gone.`} footer={<><Button variant="ghost" onClick={close}>Cancel</Button><Button variant="danger" onClick={() => { close(); void onDelete(state) }}>Delete save</Button></>}><p>The game and its cartridge save stay as they are.</p></Dialog>
    <Dialog open={asking === 'rename'} onClose={close} title={`Rename ${label}`} footer={<><Button variant="ghost" onClick={close}>Cancel</Button><Button disabled={!name.trim()} onClick={() => { close(); void onRename(state, name.trim()) }}>Save name</Button></>}><Input label="Name" value={name} maxLength={60} onChange={(event) => setName(event.target.value)}/></Dialog>
  </li>
}
