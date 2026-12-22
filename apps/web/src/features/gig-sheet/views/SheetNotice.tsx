import { Notice } from 'ui/notice'
import type { LastUpdated } from '../model/last-updated'
import { LastUpdatedPictogram } from './LastUpdatedPictogram'

interface SheetNoticeProps {
  // What is said when nothing could be read: it takes the place of the rest.
  failed: string | undefined
  // From when the data shown are; `null` while there are none.
  lastUpdated: LastUpdated | null
}

// The notice at the top of a screen that reads the sheet: from when its data
// are, with signal or without it, or that they could not be read. It is one
// notice, always in the page, so that a screen reader hears when the signal
// goes and comes back, and not each change of the time.
export function SheetNotice({ failed, lastUpdated }: SheetNoticeProps) {
  const kind = () => {
    if (failed !== undefined) return 'error'
    if (lastUpdated === null) return 'info'
    return lastUpdated.kind
  }
  const text = () => {
    if (failed !== undefined) return failed
    return lastUpdated?.text
  }
  const pictogramKind = () => {
    if (lastUpdated === null) return 'info'
    return lastUpdated.kind
  }
  return (
    <Notice
      kind={kind()}
      pictogram={<LastUpdatedPictogram kind={pictogramKind()} />}
      quietTextChange
    >
      {text()}
    </Notice>
  )
}
