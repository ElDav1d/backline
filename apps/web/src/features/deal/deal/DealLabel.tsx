import type { Ref } from 'react'
import { Check, CheckDisc, Clock, Cross } from 'ui/pictograms'
import { StatusLabel } from 'ui/status-label'
import type { DealPageShown, LabelPictogram } from '../model/deal-page'
import styles from '../views/deal.module.css'

interface DealLabelProps {
  label: NonNullable<DealPageShown['label']>
  labelRef: Ref<HTMLParagraphElement>
}

function Pictogram({ shape }: { shape: LabelPictogram }) {
  if (shape === 'check-disc') return <CheckDisc />
  if (shape === 'clock') return <Clock />
  if (shape === 'cross') return <Cross />
  return <Check />
}

// The word of the state of the deal, with its shape. It takes the focus once
// reconfirmed from this page.
export function DealLabel({ label, labelRef }: DealLabelProps) {
  return (
    <p className={styles.label} ref={labelRef} tabIndex={-1}>
      <StatusLabel
        level={label.level}
        pictogram={<Pictogram shape={label.pictogram} />}
        word={label.word}
      />
    </p>
  )
}
