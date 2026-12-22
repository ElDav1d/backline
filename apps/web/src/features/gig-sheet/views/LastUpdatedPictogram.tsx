import { Check } from 'ui/pictograms'
import { Offline } from '../ui/Pictograms'

interface LastUpdatedPictogramProps {
  kind: 'info' | 'tension'
}

// What the notice of the last update shows beside its text: the check with
// signal, and the pictogram of no signal without it.
export function LastUpdatedPictogram({ kind }: LastUpdatedPictogramProps) {
  if (kind === 'info') return <Check />
  return <Offline />
}
