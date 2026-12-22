import type { DealGoneShown } from '../model/deal-shown'
import styles from '../views/deal.module.css'

// A deal that is gone for whoever opened the link: why, with the day, the
// venue and the piece.
export function DealAcceptGone({ gone }: { gone: DealGoneShown }) {
  return (
    <div className={styles.body}>
      <p className={styles.text}>{gone.said}</p>
      <section className={styles.section}>
        <p className={styles.lead}>{gone.dayAndPlace}</p>
        <p className={styles.text}>{gone.piece}</p>
      </section>
    </div>
  )
}
