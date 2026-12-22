import { texts } from '@/shared/texts/es'
import type { DealShown } from '../model/deal-shown'
import styles from '../views/deal.module.css'

// The deal in a sentence, and its terms in plain sight.
export function DealAcceptTerms({ deal }: { deal: DealShown }) {
  const t = texts.deal.accept
  return (
    <>
      <p className={styles.lead}>{deal.deal}</p>
      <section className={styles.section} aria-labelledby="deal-piece">
        <h2 id="deal-piece" className={styles.sectionTitle}>
          {t.piece}
        </h2>
        <p className={styles.text}>{deal.piece}</p>
      </section>
      <section className={styles.section} aria-labelledby="deal-hand-over">
        <h2 id="deal-hand-over" className={styles.sectionTitle}>
          {t.handOver}
        </h2>
        <p className={styles.text}>{deal.handOver}</p>
      </section>
      <section className={styles.section} aria-labelledby="deal-money">
        <h2 id="deal-money" className={styles.sectionTitle}>
          {t.money}
        </h2>
        <p className={styles.text}>{deal.money}</p>
        <p className={styles.text}>{deal.broken}</p>
      </section>
    </>
  )
}
