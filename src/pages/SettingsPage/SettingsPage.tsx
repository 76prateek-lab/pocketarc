import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ControlEditor } from '@/components/settings/ControlEditor'
import { ControllerSection, KeyboardSection } from '@/components/settings/KeyMaps'
import parts from '@/components/settings/Settings.module.css'
import { Section, SelectRow, SliderRow, SwitchRow } from '@/components/settings/SettingsParts'
import { ShellPicker } from '@/components/settings/ShellPicker'
import { Button, Dialog, Skeleton } from '@/components/ui'
import { useSettingsEditor } from '@/hooks/useSettingsEditor'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { GamepadInput } from '@/input/gamepad'
import { estimateDeck, fitTouchKeys } from '@/input/touchFit'
import { SMALL_PHONE } from '@/input/touchLayout'
import { routes } from '@/routes/routes'
import { DEFAULT_APP_SETTINGS } from '@/services/settingsService'
import styles from './SettingsPage.module.css'
import { usePageTitle } from '@/hooks/usePageTitle'

export function SettingsPage() {
  usePageTitle('Settings')
  const { change, notice, set, settings } = useSettingsEditor()
  const [controller, setController] = useState<string>()
  const [arranging, setArranging] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const smallPhone = useMediaQuery(SMALL_PHONE)
  const gamepad = settings?.gamepad
  useEffect(() => { if (!gamepad) return; const input = new GamepadInput(gamepad, () => undefined, setController); input.start(); return () => input.stop() }, [gamepad])

  if (!settings) return <main className={styles.page} aria-busy={!notice} aria-label="Settings">{notice ? <p role="alert">{notice}</p> : <><Skeleton width={220} height={48}/>{[1, 2, 3].map((key) => <Skeleton key={key} height={180}/>)}</>}</main>
  const { appearance, audio, display, general, touch } = settings
  const upright = fitTouchKeys(touch.layouts.portrait, 'portrait', touch.size, smallPhone, estimateDeck('portrait'))
  const sizeNote = upright.size < touch.size ? `Held upright, this screen has room for ${Math.round(upright.size * 100)}%. The keys stop there so they do not touch.` : undefined
  return <main className={styles.page}>
    <header><h1 className="display-large">Settings</h1><p>Changes save by themselves and stay on this device.</p></header>
    <Section title="Look">
      <ShellPicker value={appearance.shell} onChange={(shell) => void set('appearance', 'shell', shell)}/>
      <SelectRow label="Color theme" detail="Light, dark, or the same as your device." value={appearance.theme} options={[['light', 'Light'], ['dark', 'Dark'], ['system', 'Same as device']]} onChange={(value) => void set('appearance', 'theme', value)}/>
    </Section>
    <Section title="Playing">
      <SwitchRow label="Launch last game" detail="Opens the game you played last when PocketArc starts." checked={general.launchLastGame} onChange={(value) => void set('general', 'launchLastGame', value)}/>
      <SwitchRow label="Confirm restart" detail="Asks before a restart, so you do not lose your place." checked={general.confirmRestart} onChange={(value) => void set('general', 'confirmRestart', value)}/>
      <SwitchRow label="Keep screen awake" detail="Stops the screen from dimming while a game runs. Not every browser can." checked={general.keepAwake} onChange={(value) => void set('general', 'keepAwake', value)}/>
    </Section>
    <Section title="Screen">
      <SelectRow label="Screen fit" detail="How the game fills the glass." value={display.screenFit} options={[['contain', 'Whole picture'], ['fill', 'Stretch to fill'], ['pixel-perfect', 'Exact pixels']]} onChange={(value) => void set('display', 'screenFit', value)}/>
      <SelectRow label="Display filter" detail="Redraws the picture as it is made larger." value={display.filter} options={[['original', 'None'], ['sharp', 'Sharp pixels'], ['smooth', 'Smooth']]} onChange={(value) => void set('display', 'filter', value)}/>
      <SwitchRow label="Smooth filtering" detail="Softens the edges of pixels. Turn it off for hard edges." checked={display.smoothFiltering} onChange={(value) => void set('display', 'smoothFiltering', value)}/>
      <SwitchRow label="Integer scaling" detail="Keeps every pixel the same size. The game may look smaller." checked={display.integerScaling} onChange={(value) => void set('display', 'integerScaling', value)}/>
    </Section>
    <Section title="Sound">
      <SliderRow label="Master volume" min={0} max={1} value={audio.masterVolume} onChange={(value) => void set('audio', 'masterVolume', value)}/>
      <SwitchRow label="Mute audio" detail="Games start without sound." checked={audio.muted} onChange={(value) => void set('audio', 'muted', value)}/>
    </Section>
    <Section title="Touch keys" description="For phones and tablets." action={<Button aria-expanded={arranging} onClick={() => setArranging((open) => !open)} className={styles.arrange}>{arranging ? 'Close editor' : 'Customize controls'}</Button>}>
      {arranging && <ControlEditor shell={appearance.shell} value={touch} onCancel={() => setArranging(false)} onSave={async (next) => { await change((current) => ({ ...current, touch: next }), 'Touch layout saved.'); setArranging(false) }}/>}
      <SwitchRow label="Show touch controls" detail="Turn off if you only play with a controller." checked={touch.showControls} onChange={(value) => void set('touch', 'showControls', value)}/>
      <SliderRow label="Opacity" min={0.3} max={1} value={touch.opacity} onChange={(value) => void set('touch', 'opacity', value)}/>
      <SliderRow label="Size" note={sizeNote} min={0.75} max={1.25} value={touch.size} onChange={(value) => void set('touch', 'size', value)}/>
      <SwitchRow label="Haptic feedback" detail="A short buzz with each press, if your phone can." checked={touch.haptics} onChange={(value) => void set('touch', 'haptics', value)}/>
    </Section>
    <KeyboardSection settings={settings} change={change}/>
    <ControllerSection settings={settings} change={change} controller={controller}/>
    <Section title="App details">
      <dl className={parts.versions}><div><dt>PocketArc</dt><dd>0.1.0</dd></div><div><dt>EmulatorJS</dt><dd>4.2.3</dd></div><div><dt>Core</dt><dd>mGBA</dd></div></dl>
      <div className={parts.links}><Link to={routes.about}>About PocketArc</Link><a href="/emulatorjs/licenses/EmulatorJS-GPL-3.0.txt" target="_blank" rel="noreferrer">EmulatorJS license</a><a href="/emulatorjs/licenses/mGBA-MPL-2.0.txt" target="_blank" rel="noreferrer">mGBA license</a></div>
    </Section>
    <Section title="Start over" description="Your games and saves are not touched."><Button variant="danger" onClick={() => setResetOpen(true)}><RotateCcw size={18} aria-hidden="true"/>Reset settings</Button></Section>
    <Dialog open={resetOpen} title="Reset settings?" description="Every setting goes back to how it came, including your keys and touch layout." onClose={() => setResetOpen(false)} footer={<><Button variant="ghost" onClick={() => setResetOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => { setResetOpen(false); setArranging(false); void change(() => DEFAULT_APP_SETTINGS, 'Settings reset.') }}>Reset settings</Button></>}><p>Your games and saves stay as they are.</p></Dialog>
    <p className={styles.notice} role="status" hidden={!notice}>{notice}</p>
  </main>
}
