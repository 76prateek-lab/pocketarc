import { useEffect, useSyncExternalStore } from 'react'
import { CheckCircle2, RefreshCw, X } from 'lucide-react'
import { Button, IconButton } from '@/components/ui'
import { emulatorManager } from '@/emulator/EmulatorManager'
import { pwaService } from '@/services/pwaService'
import styles from './PwaNotifications.module.css'

/** News about the app itself. It waits while a game is open. */
export function PwaNotifications() {
  const pwa = useSyncExternalStore(pwaService.subscribe, pwaService.getSnapshot, pwaService.getSnapshot)
  const emulator = useSyncExternalStore(emulatorManager.subscribe, emulatorManager.getSnapshot, emulatorManager.getSnapshot)
  const playing = !['idle', 'error'].includes(emulator.state)
  // Good news needs no answer, so it leaves by itself. An update waits for one.
  const showOffline = !playing && pwa.offlineReady
  useEffect(() => { if (!showOffline) return; const timer = window.setTimeout(() => pwaService.dismissOfflineReady(), 8_000); return () => window.clearTimeout(timer) }, [showOffline])
  return <div className={styles.notices} role="status">
    {!playing && pwa.updateAvailable && <section aria-label="Update ready">
      <RefreshCw size={20} aria-hidden="true"/>
      <div><strong>Update ready</strong><p>The page reloads. Your games and saves stay.</p></div>
      <Button disabled={pwa.updating} onClick={() => void pwaService.requestUpdate()}>{pwa.updating ? 'Updating…' : 'Update now'}</Button>
      <IconButton label="Dismiss update" onClick={() => pwaService.dismissUpdate()}><X size={20}/></IconButton>
    </section>}
    {showOffline && <section aria-label="Ready offline">
      <CheckCircle2 size={20} aria-hidden="true"/>
      <div><strong>Ready offline</strong><p>PocketArc now opens without a connection.</p></div>
      <IconButton label="Dismiss offline notice" onClick={() => pwaService.dismissOfflineReady()}><X size={20}/></IconButton>
    </section>}
  </div>
}
