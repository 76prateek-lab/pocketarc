import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Button, Skeleton } from '@/components/ui'
import { useStorage } from '@/hooks/useStorage'
import { formatBytes } from '@/utils/formatBytes'
import styles from './Saves.module.css'

export function StorageSummary({ gameCount }: { gameCount: number }) {
  const { breakdown, estimate, protect } = useStorage()
  const [notice, setNotice] = useState('')
  const used = estimate?.usage !== undefined && estimate.quota ? Math.min(100, estimate.usage / estimate.quota * 100) : undefined
  const rows = breakdown && [
    [gameCount === 1 ? 'Games, 1 on the shelf' : `Games, ${gameCount} on the shelf`, breakdown.romBytes], ['Cartridge saves', breakdown.saveBytes],
    ['Save slots', breakdown.saveStateBytes], ['Screenshots', breakdown.screenshotBytes], ['Covers', breakdown.coverBytes],
  ] as const

  return <section className={styles.panel} aria-labelledby="storage-heading">
    <div className={styles.total}>
      <h2 id="storage-heading">On this device</h2>
      {breakdown === null ? <p>PocketArc could not measure its files.</p> : breakdown ? <strong>{formatBytes(breakdown.totalBytes)}</strong> : <Skeleton width={120} height={38}/>}
      {used !== undefined && <>
        <div className={styles.meter} role="meter" aria-label="Browser storage used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(used)}><span style={{ width: `${Math.max(used, 1)}%` }}/></div>
        <p>This browser is using {formatBytes(estimate?.usage)} of the {formatBytes(estimate?.quota)} it allows, app files included.</p>
      </>}
      {estimate && !estimate.supported && <p>This browser does not say how much room is left.</p>}
    </div>
    <dl className={styles.rows}>{rows?.map(([label, bytes]) => <div key={label}><dt>{label}</dt><dd>{formatBytes(bytes)}</dd></div>)}</dl>
    <div className={styles.protect}>
      <ShieldCheck size={20} aria-hidden="true"/>
      <p>{estimate?.persistent ? 'Protected. The browser will not clear these files when space runs low.' : 'If space runs low, the browser may clear these files. You can ask it not to.'}</p>
      {estimate && !estimate.persistent && <Button onClick={() => void protect().then((granted) => setNotice(granted ? '' : 'The browser said no. Your files are still kept, so make a backup now and then.'))}>Protect my files</Button>}
    </div>
    {notice && <p className={styles.notice} role="status">{notice}</p>}
  </section>
}
