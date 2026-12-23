import type { ReactNode } from 'react'
import { Check } from 'ui/pictograms'
import { Notice } from 'ui/notice'
import type { LastUpdated } from './last-updated'

interface LastUpdatedNoticeProps {
  // What is said when nothing could be read: it takes the place of the rest.
  failed: string | undefined
  // From when the data shown are; `null` while there are none.
  lastUpdated: LastUpdated | null
  // The pictogram of no signal, `ui/pictograms`: whoever uses the notice draws
  // it, so the package keeps only what some journey imports.
  offlinePictogram: ReactNode
}

// The notice at the top of a screen that reads without signal: from when its
// data are, with signal or without it, or that they could not be read. It is
// one notice, always in the page, so that a screen reader hears when the
// signal goes and comes back, and not each change of the time.
export function LastUpdatedNotice({
  failed,
  lastUpdated,
  offlinePictogram,
}: LastUpdatedNoticeProps) {
  const kind = () => {
    if (failed !== undefined) return 'error'
    if (lastUpdated === null) return 'info'
    return lastUpdated.kind
  }
  const text = () => {
    if (failed !== undefined) return failed
    return lastUpdated?.text
  }
  const withoutSignal = lastUpdated?.kind === 'tension'
  const pictogram = withoutSignal ? offlinePictogram : <Check />
  return (
    <Notice kind={kind()} pictogram={pictogram} quietTextChange>
      {text()}
    </Notice>
  )
}
