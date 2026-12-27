import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button, Select } from '@/components/ui'
import type { SettingsEditor } from '@/hooks/useSettingsEditor'
import { formatKey } from '@/input/formatKey'
import { APP_COMMANDS, GAME_ACTIONS, type InputBinding } from '@/input/inputTypes'
import { DEFAULT_GAMEPAD_MAPPING, DEFAULT_KEYBOARD_MAPPING } from '@/input/mappings'
import type { AppSettings } from '@/types/settings'
import { Section } from './SettingsParts'
import styles from './Settings.module.css'

const LABELS: Record<InputBinding, string> = { UP: 'Up', DOWN: 'Down', LEFT: 'Left', RIGHT: 'Right', A: 'A', B: 'B', L: 'L', R: 'R', START: 'Start', SELECT: 'Select', QUICK_SAVE: 'Quick save', QUICK_LOAD: 'Quick load', FAST_FORWARD: 'Fast forward', PAUSE: 'Pause', FULLSCREEN: 'Full screen', MENU: 'Play menu' }
const ACTIONS: InputBinding[] = [...GAME_ACTIONS, ...APP_COMMANDS]
type Props = { settings: AppSettings; change: SettingsEditor['change'] }

export function KeyboardSection({ change, settings }: Props) {
  const [listening, setListening] = useState<InputBinding>()
  /** Two actions never share a key: the one that had it takes the old key. */
  function mapKey(action: InputBinding, code: string) {
    setListening(undefined)
    const other = ACTIONS.find((candidate) => candidate !== action && settings.keyboard[candidate] === code)
    void change((current) => {
      const keyboard = { ...current.keyboard, [action]: code }
      if (other) keyboard[other] = current.keyboard[action]
      return { ...current, keyboard }
    }, other ? `Saved. ${LABELS[other]} now uses ${formatKey(settings.keyboard[action])}.` : 'Saved.')
  }
  return <Section title="Keyboard" description="Press a key to change it." action={<Button variant="ghost" onClick={() => void change((current) => ({ ...current, keyboard: { ...DEFAULT_KEYBOARD_MAPPING } }), 'Keyboard reset.')}><RotateCcw size={18} aria-hidden="true"/>Reset keyboard</Button>}>
    <ul className={styles.keys}>{ACTIONS.map((action) => <li key={action}><span>{LABELS[action]}</span><button
      type="button" aria-label={listening === action ? `Press a key for ${LABELS[action]}` : `${LABELS[action]}: ${formatKey(settings.keyboard[action])}. Change key`} data-listening={listening === action || undefined}
      // Safari does not focus a button when it is clicked, and only a focused one hears the key.
      onClick={(event) => { event.currentTarget.focus(); setListening(action) }} onBlur={() => setListening(undefined)}
      onKeyDown={(event) => { if (listening === action) { event.preventDefault(); mapKey(action, event.code) } }}
    >{listening === action ? 'Press a key' : formatKey(settings.keyboard[action])}</button></li>)}</ul>
  </Section>
}

export function ControllerSection({ change, controller, settings }: Props & { controller?: string }) {
  return <Section title="Controller" description={controller ? `${controller} is connected.` : 'Connect a controller and press any button on it.'} action={<Button variant="ghost" onClick={() => void change((current) => ({ ...current, gamepad: { ...DEFAULT_GAMEPAD_MAPPING } }), 'Controller reset.')}><RotateCcw size={18} aria-hidden="true"/>Reset controller</Button>}>
    <div className={styles.buttons}>{GAME_ACTIONS.map((action) => <Select key={action} label={LABELS[action]} value={settings.gamepad[action]} onChange={(event) => { const button = Number(event.target.value); void change((current) => ({ ...current, gamepad: { ...current.gamepad, [action]: button } })) }}>{Array.from({ length: 16 }, (_, index) => <option key={index} value={index}>Button {index}</option>)}</Select>)}</div>
  </Section>
}
