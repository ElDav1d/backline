import { CreateGigSheetScreen } from '@/features/gig-sheet'
import { UnsavedDataCache } from '@/shared/data-cache/DataCacheProvider'

// Anyone may write the gig sheet: they identify themselves when they save it.
// Nothing of it is saved on the device but what the screen keeps while the
// person identifies themselves.
export default function CreateGigSheetPage() {
  return (
    <UnsavedDataCache>
      <CreateGigSheetScreen />
    </UnsavedDataCache>
  )
}
