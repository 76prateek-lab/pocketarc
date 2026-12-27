import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useParams } from 'react-router-dom'
import { CheatManager } from '@/components/emulator/CheatManager'
import { PlayHeader } from '@/components/emulator/PlayHeader'
import { PlayMenu } from '@/components/emulator/PlayMenu'
import { PlayStage } from '@/components/emulator/PlayStage'
import { PlayTray } from '@/components/emulator/PlayTray'
import { SaveSlots } from '@/components/emulator/SaveSlots'
import { HandheldMessage } from '@/components/hardware'
import { ButtonLink } from '@/components/ui'
import { emulatorManager } from '@/emulator/EmulatorManager'
import { useGame } from '@/hooks/useGames'
import { useIdle } from '@/hooks/useIdle'
import { usePlaySession } from '@/hooks/usePlaySession'
import { usePlaySize } from '@/hooks/usePlaySize'
import { useShell } from '@/hooks/useSettings'
import { useSaveStates } from '@/hooks/useSaves'
import { routes } from '@/routes/routes'
import styles from './PlayPage.module.css'
import { usePageTitle } from '@/hooks/usePageTitle'

export function PlayPage() {
  const { gameId } = useParams()
  const game = useGame(gameId)
  usePageTitle(game === null ? 'Game not found' : game && `Playing ${game.title}`)
  const size = usePlaySize()
  const session = usePlaySession(game, size.toggle)
  const hasQuickSave = useSaveStates(gameId).some((state) => state.slot === 'quick')
  const shell = useShell()
  const [cheatsOpen, setCheatsOpen] = useState(false)
  const playing = session.emulator.state === 'running' && !session.tray && size.mode !== 'touch'
  const idle = useIdle(playing, playing ? emulatorManager.getInputWindow() : undefined)

  // Enter is the Start key, so the last button you clicked must not keep the keyboard.
  const trayWasOpen = useRef(false)
  useEffect(() => {
    if (trayWasOpen.current && !session.tray) emulatorManager.getInputWindow()?.focus()
    trayWasOpen.current = Boolean(session.tray)
  }, [session.tray])
  const returnToGame = (event: MouseEvent) => { if (event.detail > 0 && !session.tray) emulatorManager.getInputWindow()?.focus() }

  if (game === undefined) return <main className={styles.message}><div className={styles.glass}><HandheldMessage title="Finding your game" reading/></div></main>
  if (game === null) return <main className={styles.message}><h1 className="display-medium">Game not found</h1><p>This game is no longer on your shelf.</p><ButtonLink to={routes.shelf}>Back to the shelf</ButtonLink></main>
  return <main className={styles.page} data-mode={size.mode} data-shell={shell}>
    <PlayHeader title={game.title} mode={size.mode} idle={idle} session={session} onToggleSize={size.toggle} onClick={returnToGame}/>
    <PlayStage game={game} shell={shell} mode={size.mode} session={session}/>
    {session.tray && <PlayTray title={session.tray === 'menu' ? 'Play menu' : 'Save slots'} onClose={() => session.closeTray()} onBack={session.tray === 'slots' ? () => session.showTray('menu') : undefined}>
      {session.tray === 'menu'
        ? <PlayMenu mode={size.mode} session={session} hasQuickSave={hasQuickSave} onCheats={() => setCheatsOpen(true)} onToggleSize={size.toggle}/>
        : <SaveSlots gameId={game.id} session={session}/>}
    </PlayTray>}
    <CheatManager gameId={game.id} open={cheatsOpen} onClose={() => setCheatsOpen(false)} onChange={(next) => emulatorManager.setCheats(next)}/>
    <p className={styles.notice} role="status" hidden={!session.notice}>{session.notice}</p>
  </main>
}
