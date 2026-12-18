import { Suspense } from 'react'
import { CreateGigSheetScreen } from '@/features/gig-sheet'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'
import { UnsavedDataCache } from '@/shared/data-cache/DataCacheProvider'

// Anyone may write the gig sheet: they identify themselves when they save it.
// What they wrote may come back from the device after identifying, which the
// server does not know, so the screen is painted only in the browser.
export default function CreateGigSheetPage() {
  return (
    <UnsavedDataCache>
      <BrowserOnly>
        <Suspense>
          <CreateGigSheetScreen />
        </Suspense>
      </BrowserOnly>
    </UnsavedDataCache>
  )
}
