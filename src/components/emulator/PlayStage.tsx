import { useCallback, useSyncExternalStore, type ReactNode } from 'react'
import { BrandMark } from '@/components/brand/BrandMark'
import { TouchControls } from '@/components/emulator/TouchControls'
import { Handheld, HandheldMessage } from '@/components/hardware'
import { Button } from '@/components/ui'
import { useCoverUrl } from '@/hooks/useCover'
import type { PlayMode } from '@/hooks/usePlaySize'
import { EMULATOR_MOUNT_ID, type PlaySession } from '@/hooks/usePlaySession'
import type { InputManager } from '@/input/InputManager'
import type { GameAction } from '@/input/inputTypes'
import type { Game } from '@/types/game'
import type { ShellColor } from '@/types/settings'
import styles from './PlayStage.module.css'

const BUSY: Record<string, string> = { idle: 'Getting ready', preparing: 'Getting ready', loading: 'Reading the cartridge', destroying: 'Saving and closing' }
const NOTHING_HELD: ReadonlySet<GameAction> = new Set()

/**
 * The running game. The frame it runs in reloads if it is ever moved in the
 * document, so every size uses the same elements and changes only their styles.
 */
export function PlayStage({ game, mode, session, shell }: { game: Game; mode: PlayMode; session: PlaySession; shell: ShellColor }) {
  const { emulator, inputManager } = session
  const busy = BUSY[emulator.state]
  return <div className={styles.well} data-mode={mode} inert={Boolean(session.tray)}>
    <div className={styles.console}><Console game={game} shell={shell} bare={mode !== 'handheld'} manager={inputManager}>
      <section className={styles.stage} aria-label={`${game.title} play area`}>
        <div id={EMULATOR_MOUNT_ID} className={styles.mount}/>
        {busy && <div className={styles.cover}><HandheldMessage title={game.title} detail={busy} reading/></div>}
        {emulator.state === 'error' && <div className={styles.cover} role="alert"><strong>The game did not start</strong><span>{emulator.error ?? 'Something went wrong while reading it.'}</span><Button onClick={session.launch}>Try again</Button></div>}
        {emulator.state === 'paused' && !session.tray && <div className={styles.cover} data-paused><strong>Paused</strong><Button variant="play" onClick={session.togglePause}>Resume</Button></div>}
        <p className="visually-hidden" role="status">{emulator.state === 'paused' ? 'Paused' : emulator.state === 'running' ? 'Playing' : ''}</p>
      </section>
    </Console></div>
    {mode === 'touch' && inputManager && <TouchControls manager={inputManager}/>}
    {mode === 'touch' && <p className={styles.plate} aria-hidden="true"><BrandMark size={18}/>PocketArc</p>}
  </div>
}

/** Subscribes to held keys here, so a key press redraws the shell and not the page. */
function Console({ bare, children, game, manager, shell }: { shell: ShellColor; bare: boolean; children: ReactNode; game: Game; manager?: InputManager }) {
  const src = useCoverUrl(game.coverId, game.coverUrl)
  const pressed = useSyncExternalStore(useCallback((notify: () => void) => manager?.subscribeHeld(notify) ?? (() => undefined), [manager]), () => manager?.heldSnapshot() ?? NOTHING_HELD)
  const press = useCallback((action: GameAction, down: boolean, pointer: number) => manager?.touch(action, down, pointer), [manager])
  return <Handheld bare={bare} shell={shell} pointerOnly label="Handheld" cartridge={{ id: game.id, title: game.title, src }} pressed={pressed} onAction={press}>{children}</Handheld>
}
