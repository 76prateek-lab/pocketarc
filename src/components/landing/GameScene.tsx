import styles from './GameScene.module.css'

/** A 240 by 160 sample screen, scaled up without smoothing. */
export function GameScene({ alt = '', src }: { src: string; alt?: string }) {
  return <img className={styles.scene} src={src} alt={alt} width={240} height={160} draggable={false}/>
}
