import { texts } from '@/shared/texts/es'
import { Check } from 'ui/pictograms'
import { Van } from '../ui/Pictograms'
import { StatusLabel } from '../ui/StatusLabel'

interface LoadListRowLabelProps {
  // Whether the band loads the piece, or someone else does.
  label: 'carry' | 'dontCarry'
}

// What a row of the load list says of its piece: it travels, or it is covered.
export function LoadListRowLabel({ label }: LoadListRowLabelProps) {
  const t = texts.gigSheet.pieces.status
  if (label === 'carry') {
    return <StatusLabel level="solved" pictogram={<Van />} word={t.travels} />
  }
  return <StatusLabel level="solved" pictogram={<Check />} word={t.covered} />
}
