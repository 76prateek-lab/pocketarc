import styles from './AppLayout.module.css'

export function PoweredBy() {
  return <div className={styles.poweredBy} role="group" aria-label="Powered by 7SP"><span>Powered by</span><img src="/brand/7sp-mark.png" alt="7SP"/></div>
}
