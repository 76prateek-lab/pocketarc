import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import { emulatorManager } from '@/emulator/EmulatorManager'
import { useResolvedGameSettings } from '@/hooks/useSettings'
import { InputManager } from '@/input/InputManager'
import type { AppCommand } from '@/input/inputTypes'
import { routes } from '@/routes/routes'
import { claimLaunch } from '@/services/launchSession'
import { PlaytimeService } from '@/services/playtimeService'
import { DEFAULT_APP_SETTINGS, resolveGameSettings, settingsService, toResolvedInputSettings } from '@/services/settingsService'
import { WakeLockService } from '@/services/wakeLockService'
import { cheatRepository } from '@/storage/cheatRepository'
import type { Game } from '@/types/game'

export const EMULATOR_MOUNT_ID = 'emulator-root'
const ACTIVE = ['ready', 'running', 'paused']
const FALLBACK = { global: DEFAULT_APP_SETTINGS, game: undefined, resolved: resolveGameSettings(DEFAULT_APP_SETTINGS) }
export type Speed = 1 | 2 | 4
export type TrayView = 'menu' | 'slots'

/** Runs one game while the play page is open: emulator, controls, playtime, wake lock and cheats. */
export function usePlaySession(game: Game | null | undefined, onFullscreen: () => void) {
  const navigate = useNavigate()
  // Playtime and saves update the record while playing; only a different game may restart the emulator.
  const [activeGame, setActiveGame] = useState(game)
  if (game && activeGame?.id !== game.id) setActiveGame(game)
  const configured = useResolvedGameSettings(game?.id) ?? FALLBACK
  const { global, resolved } = configured
  const cheats = useLiveQuery(() => game ? cheatRepository.forGame(game.id) : [], [game?.id], [])
  const playtimeRef = useRef<PlaytimeService | undefined>(undefined)
  const wakeLockRef = useRef<WakeLockService | undefined>(undefined)
  const [inputManager, setInputManager] = useState<InputManager>()
  const [speed, setSpeedState] = useState<Speed>(1)
  const [notice, setNotice] = useState('')
  const [tray, setTray] = useState<TrayView>()
  const pausedByTray = useRef(false)
  const emulator = useSyncExternalStore(emulatorManager.subscribe, emulatorManager.getSnapshot, emulatorManager.getSnapshot)
  const active = ACTIVE.includes(emulator.state)

  const launch = useCallback(() => {
    const mount = document.getElementById(EMULATOR_MOUNT_ID)
    if (activeGame && mount) void emulatorManager.launch({ game: activeGame, mount }).catch(() => undefined)
  }, [activeGame])
  useEffect(() => { claimLaunch() }, [])
  useEffect(() => { launch(); return () => { void emulatorManager.destroy() } }, [launch])

  useEffect(() => {
    if (!activeGame) return
    const playtime = new PlaytimeService(activeGame.id); const wakeLock = new WakeLockService()
    playtimeRef.current = playtime; wakeLockRef.current = wakeLock
    const visibility = () => {
      void wakeLock.visibilityChanged()
      if (document.visibilityState === 'hidden') { void playtime.pause(); void emulatorManager.flushSaves() }
      else if (emulatorManager.getSnapshot().state === 'running') playtime.resume()
    }
    const pageHide = () => { void playtime.pause(); void emulatorManager.flushSaves() }
    document.addEventListener('visibilitychange', visibility); window.addEventListener('pagehide', pageHide)
    return () => {
      document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pagehide', pageHide)
      void playtime.close(); void wakeLock.dispose(); playtimeRef.current = undefined; wakeLockRef.current = undefined
    }
  }, [activeGame])

  useEffect(() => {
    const running = emulator.state === 'running'
    if (running) { void playtimeRef.current?.start(); playtimeRef.current?.resume() } else void playtimeRef.current?.pause()
    void wakeLockRef.current?.setPlaying(running && document.visibilityState === 'visible' && global.general.keepAwake)
  }, [emulator.state, global.general.keepAwake])
  useEffect(() => { if (speed !== 1) emulatorManager.fastForward(emulator.state === 'running' ? speed : 1) }, [emulator.state, speed])
  useEffect(() => { if (active) emulatorManager.setDisplay(resolved.display) }, [active, emulator.state, resolved.display])
  const volume = resolved.audio.muted ? 0 : resolved.audio.masterVolume
  useEffect(() => { if (active) emulatorManager.setVolume(volume) }, [active, emulator.state, volume])
  useEffect(() => { if (active) emulatorManager.setCheats(cheats) }, [active, cheats, emulator.state])
  useEffect(() => { const target = emulatorManager.getInputWindow(); if (inputManager && target && active) inputManager.attachKeyboardTarget(target) }, [active, emulator.state, inputManager])
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 4_000); return () => window.clearTimeout(timer) }, [notice])

  const run = useCallback(async (action: Promise<unknown>, done: string) => {
    setNotice('')
    try { await action; setNotice(done); return true }
    catch (error) { setNotice(error instanceof Error ? error.message : 'That did not work. Try again.'); return false }
  }, [])
  const setSpeed = useCallback((next: Speed) => { setSpeedState(next); emulatorManager.fastForward(next) }, [])
  const togglePause = useCallback(() => { if (emulatorManager.getSnapshot().state === 'paused') emulatorManager.resume(); else emulatorManager.pause() }, [])
  const openTray = useCallback((view: TrayView) => {
    if (emulatorManager.getSnapshot().state === 'running') { pausedByTray.current = true; emulatorManager.pause() }
    setTray(view)
  }, [])
  /** Closing gives back the state the tray found: a game you paused yourself stays paused. */
  const closeTray = useCallback((play = false) => {
    if (play || pausedByTray.current) emulatorManager.resume()
    pausedByTray.current = false; setTray(undefined)
  }, [])
  const quickSave = useCallback(() => run(emulatorManager.quickSave(), 'Quick save made.'), [run])
  const quickLoad = useCallback(() => run(emulatorManager.quickLoad(), 'Quick save loaded.'), [run])
  const screenshot = useCallback(() => run(emulatorManager.captureScreenshot(), 'Screenshot kept on this device.'), [run])

  // Commands change with the page; the input manager must not restart and drop held keys when they do.
  const multiplier = resolved.fastForward.multiplier
  const commandRef = useRef<(action: AppCommand, pressed: boolean) => void>(undefined)
  useEffect(() => {
    commandRef.current = (action, pressed) => {
      if (action === 'FAST_FORWARD') { setSpeed(pressed ? multiplier : 1); return }
      if (!pressed) return
      if (action === 'QUICK_SAVE') void quickSave()
      if (action === 'QUICK_LOAD') void quickLoad()
      if (action === 'PAUSE') togglePause()
      if (action === 'FULLSCREEN') onFullscreen()
      if (action === 'MENU') openTray('menu')
    }
  }, [multiplier, onFullscreen, openTray, quickLoad, quickSave, setSpeed, togglePause])
  useEffect(() => {
    if (!activeGame) return
    const manager = new InputManager((action, pressed) => emulatorManager.input(action, pressed), (action, pressed) => commandRef.current?.(action, pressed))
    let cancelled = false
    void manager.start(toResolvedInputSettings(resolved)).then(() => { if (!cancelled) setInputManager(manager) })
    return () => { cancelled = true; manager.stop() }
  }, [activeGame, resolved])

  function saveAudio(audio: { masterVolume: number; muted: boolean }) {
    emulatorManager.setVolume(audio.muted ? 0 : audio.masterVolume)
    void settingsService.saveAppSettings({ ...global, audio }).catch(() => setNotice('The volume could not be remembered.'))
  }
  async function exit(destination: string = routes.shelf) {
    await playtimeRef.current?.close(); await wakeLockRef.current?.dispose(); await emulatorManager.destroy(); navigate(destination)
  }

  return {
    emulator, active, inputManager, keyboard: resolved.keyboard, confirmRestart: global.general.confirmRestart,
    notice, run, launch, exit, togglePause, quickSave, quickLoad, screenshot,
    speed, setSpeed, volume,
    setVolume: (next: number) => saveAudio({ masterVolume: next, muted: next === 0 }),
    toggleMute: () => saveAudio({ masterVolume: resolved.audio.masterVolume || 0.5, muted: volume > 0 }),
    tray, openTray, closeTray, showTray: setTray,
    restart: () => { emulatorManager.restart(); closeTray(true) },
  }
}

export type PlaySession = ReturnType<typeof usePlaySession>
