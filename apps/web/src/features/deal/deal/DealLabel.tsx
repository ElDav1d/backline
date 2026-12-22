import { Check, CheckDisc, Clock, Cross } from 'ui/pictograms'
import { StatusLabel } from 'ui/status-label'
import type { DealPageShown, LabelPictogram } from '../model/deal-page'

interface DealLabelProps {
  label: NonNullable<DealPageShown['label']>
}

function Pictogram({ shape }: { shape: LabelPictogram }) {
  if (shape === 'check-disc') return <CheckDisc />
  if (shape === 'clock') return <Clock />
  if (shape === 'cross') return <Cross />
  return <Check />
}

// The word of the state of the deal, with its shape.
export function DealLabel({ label }: DealLabelProps) {
  return (
    <div>
      <StatusLabel
        level={label.level}
        pictogram={<Pictogram shape={label.pictogram} />}
        word={label.word}
      />
    </div>
  )
}
