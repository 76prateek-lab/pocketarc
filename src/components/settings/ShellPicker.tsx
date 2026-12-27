import { Handheld } from '@/components/hardware'
import type { ShellColor } from '@/types/settings'
import styles from './Settings.module.css'

const SHELLS: [ShellColor, string][] = [['graphite', 'Graphite'], ['bone', 'Bone'], ['tide', 'Tide']]

export function ShellPicker({ onChange, value }: { value: ShellColor; onChange: (shell: ShellColor) => void }) {
  return <fieldset className={styles.shells}><legend>Shell</legend>{SHELLS.map(([id, name]) => <label key={id}>
    <span className={styles.shell} aria-hidden="true"><Handheld shell={id}><span/></Handheld></span>
    <span className={styles.shellName}><input type="radio" name="shell" checked={value === id} onChange={() => onChange(id)}/>{name}</span>
  </label>)}</fieldset>
}
