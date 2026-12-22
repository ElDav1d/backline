import { Check, Clock } from 'ui/pictograms'

interface CodeNoticePictogramProps {
  // Whether a new code was sent: the check says it, and the clock says to wait.
  resent: boolean
}

// What the notice of the code step shows beside its text.
export function CodeNoticePictogram({ resent }: CodeNoticePictogramProps) {
  if (resent) return <Check />
  return <Clock />
}
