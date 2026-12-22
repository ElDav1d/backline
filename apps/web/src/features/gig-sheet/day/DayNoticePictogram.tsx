import { Check, Clock } from 'ui/pictograms'

interface DayNoticePictogramProps {
  kind: 'info' | 'tension'
}

// What the notice of the day shows beside its text: the check when the data
// are up to date, and the clock when they are the ones kept on the device.
export function DayNoticePictogram({ kind }: DayNoticePictogramProps) {
  if (kind === 'info') return <Check />
  return <Clock />
}
