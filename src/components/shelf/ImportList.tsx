import { Check, CircleAlert, LoaderCircle } from 'lucide-react'
import type { ImportProgress } from '@/services/romImportService'
import styles from './ImportList.module.css'

export function ImportList({ imports }: { imports: ImportProgress[] }) {
  return <ul className={styles.list} aria-label="Games being added" aria-live="polite" hidden={imports.length === 0}>
    {imports.map(({ fileName, message, stage }) => <li key={fileName} data-stage={stage}>
      {stage === 'Complete' ? <Check size={18} aria-hidden="true"/> : stage === 'Failed' ? <CircleAlert size={18} aria-hidden="true"/> : <LoaderCircle size={18} className={styles.spinner} aria-hidden="true"/>}
      <span className={styles.file}>{fileName}</span><span className={styles.stage}>{message ?? (stage === 'Complete' ? 'Added to your shelf' : `${stage}…`)}</span>
    </li>)}
  </ul>
}
