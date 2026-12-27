import { registerSW } from 'virtual:pwa-register'

export type PwaSnapshot = { offlineReady: boolean; updateAvailable: boolean; updating: boolean }

export class PwaService {
  private listeners = new Set<() => void>()
  private initialized = false
  private updateSW?: (reloadPage?: boolean) => Promise<void>
  private snapshot: PwaSnapshot = { offlineReady: false, updateAvailable: false, updating: false }

  initialize() {
    if (this.initialized || typeof window === 'undefined' || !('serviceWorker' in navigator)) return
    this.initialized = true
    this.updateSW = registerSW({
      immediate: true,
      onOfflineReady: () => this.patch({ offlineReady: true }),
      onNeedRefresh: () => this.patch({ updateAvailable: true }),
      onRegisterError: (error) => { if (import.meta.env.DEV) console.error('Service worker registration failed.', error) },
    })
  }

  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => this.listeners.delete(listener) }
  getSnapshot = () => this.snapshot
  dismissOfflineReady() { this.patch({ offlineReady: false }) }
  dismissUpdate() { this.patch({ updateAvailable: false }) }

  /** Reloads the page, so it is only offered while no game is open. */
  async requestUpdate() {
    if (!this.updateSW || !this.snapshot.updateAvailable || this.snapshot.updating) return
    this.patch({ updating: true })
    try { await this.updateSW(true) }
    catch { this.patch({ updating: false, updateAvailable: true }) }
  }

  private patch(patch: Partial<PwaSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch }
    this.listeners.forEach((listener) => listener())
  }
}

export const pwaService = new PwaService()
