import type { Ref } from 'react'
import type { MarkedShown } from '../model/deal-outcome'
import styles from '../views/deal.module.css'

interface DealMarkedProps {
  marked: MarkedShown
  sentenceRef: Ref<HTMLParagraphElement>
}

// What whoever reads the deal marked of the other party and, under it, the
// text they wrote, if they did.
export function DealMarked({ marked, sentenceRef }: DealMarkedProps) {
  return (
    <div className={styles.what}>
      <p className={styles.marked} ref={sentenceRef} tabIndex={-1}>
        {marked.sentence}
      </p>
      {marked.wrote !== null && <p className={styles.wrote}>{marked.wrote}</p>}
    </div>
  )
}
