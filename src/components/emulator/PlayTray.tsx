import { useRef, type ReactNode } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { useFocusTrap } from '@/components/ui/useFocusTrap'
import styles from './PlayTray.module.css'

type Props = { title: string; children: ReactNode; onBack?: () => void; onClose: () => void }

/** Beside the handheld on a wide screen, rising from the bottom edge on a phone. */
export function PlayTray({ children, onBack, onClose, title }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, true, onClose)
  return <>
    <div className={styles.backdrop} onPointerDown={(event) => { event.preventDefault(); onClose() }}/>
    <div ref={ref} className={styles.tray} role="dialog" aria-modal="true" aria-labelledby="play-tray-title">
      <header>{onBack && <IconButton label="Back to play menu" onClick={onBack}><ArrowLeft size={20}/></IconButton>}<h2 id="play-tray-title">{title}</h2><IconButton label="Close and resume" onClick={onClose}><X size={20}/></IconButton></header>
      <div className={styles.scroll}>{children}</div>
    </div>
  </>
}
