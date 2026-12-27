import { useCallback, useEffect, useRef, useState } from 'react'
import { settingsService } from '@/services/settingsService'
import type { AppSettings } from '@/types/settings'

type Update = (current: AppSettings) => AppSettings

/** Settings that save as they change. A slow save never overwrites a newer one. */
export function useSettingsEditor() {
  const [settings, setSettings] = useState<AppSettings>()
  const [notice, setNotice] = useState('')
  const latest = useRef<AppSettings | undefined>(undefined)
  const revision = useRef(0)
  useEffect(() => {
    settingsService.getAppSettings().then((value) => { latest.current = value; setSettings(value) }).catch(() => setNotice('Your settings could not be read. Reload the page to try again.'))
  }, [])
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 4_000); return () => window.clearTimeout(timer) }, [notice])

  const change = useCallback(async (update: Update, message = 'Saved.') => {
    if (!latest.current) return
    const next = update(latest.current); const current = ++revision.current
    latest.current = next; setSettings(next)
    try {
      const saved = await settingsService.saveAppSettings(next)
      if (current === revision.current) { latest.current = saved; setSettings(saved); setNotice(message) }
    } catch { if (current === revision.current) setNotice('That could not be saved. Try again.') }
  }, [])
  /** Changes one value inside a group, such as the volume inside audio. */
  const set = useCallback(<Group extends 'appearance' | 'general' | 'display' | 'touch' | 'audio', Key extends keyof AppSettings[Group]>(group: Group, key: Key, value: AppSettings[Group][Key]) => (
    change((current) => ({ ...current, [group]: { ...current[group], [key]: value } }))
  ), [change])
  return { settings, notice, change, set }
}

export type SettingsEditor = ReturnType<typeof useSettingsEditor>
