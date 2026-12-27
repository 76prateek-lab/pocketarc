import { useSyncExternalStore } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui'
import { installService } from '@/services/installService'

export function InstallAppButton() {
  const install = useSyncExternalStore(installService.subscribe, installService.getSnapshot, installService.getSnapshot)
  if (!install.canInstall) return null
  return <Button variant="ghost" disabled={install.prompting} onClick={() => void installService.prompt()}><Download size={18} aria-hidden="true"/>{install.prompting ? 'Opening…' : 'Install'}</Button>
}
