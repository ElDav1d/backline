import { Datum } from 'ui/datum'
import type { TimesShown } from '../model/deal-page'

interface DealTimesProps {
  times: TimesShown
}

// The time of delivery and the time of pickup, each with its label. They go
// inside the `dl` of whoever uses them.
export function DealTimes({ times }: DealTimesProps) {
  return (
    <>
      <Datum label={times.delivery.label} value={times.delivery.value} />
      <Datum label={times.pickup.label} value={times.pickup.value} />
    </>
  )
}
