import { texts } from '@/shared/texts/es'
import styles from './prototype-page.module.css'

// PROTOTYPE (#563). What every screen of the prototype says of itself.
export function PrototypeMark() {
  return <p className={styles.mark}>{texts.prototype.mark}</p>
}
