import { useId, type ReactNode } from 'react'
import { Select, Switch } from '@/components/ui'
import styles from './Settings.module.css'

export function Section({ action, children, description, title }: { action?: ReactNode; children: ReactNode; description?: string; title: string }) {
  return <section className={styles.section}><header><h2>{title}</h2>{description && <p>{description}</p>}{action}</header><div>{children}</div></section>
}

export function SwitchRow({ checked, detail, label, onChange }: { checked: boolean; detail: string; label: string; onChange: (checked: boolean) => void }) {
  return <div className={styles.row}><Words label={label} detail={detail}/><Switch label={label} labelHidden checked={checked} onChange={onChange}/></div>
}

export function SelectRow<Value extends string>({ detail, label, onChange, options, value }: { detail: string; label: string; options: [Value, string][]; value: Value; onChange: (value: Value) => void }) {
  return <div className={`${styles.row} ${styles.choice}`}><Words label={label} detail={detail}/><Select label={label} labelHidden value={value} onChange={(event) => onChange(event.target.value as Value)}>{options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</Select></div>
}

export function SliderRow({ label, max, min, note, onChange, value }: { label: string; note?: string; min: number; max: number; value: number; onChange: (value: number) => void }) {
  const noteId = useId()
  return <label className={styles.slider}><span>{label}</span><input aria-label={label} aria-describedby={note && noteId} type="range" min={min} max={max} step={0.05} value={value} onChange={(event) => onChange(Number(event.target.value))}/><output>{Math.round(value * 100)}%</output>{note && <small id={noteId}>{note}</small>}</label>
}

function Words({ detail, label }: { label: string; detail: string }) { return <div><strong aria-hidden="true">{label}</strong><span>{detail}</span></div> }
