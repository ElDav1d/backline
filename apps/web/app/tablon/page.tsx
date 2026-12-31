import { Suspense } from 'react'
import { BoardScreen } from '@/features/prototype'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'
import { UnsavedDataCache } from '@/shared/data-cache/DataCacheProvider'

// PROTOTYPE (#563), not to be merged. The public list of wanted. It reads in
// the browser: the search is in the address.
export default function BoardPage() {
  return (
    <UnsavedDataCache>
      <BrowserOnly>
        <Suspense>
          <BoardScreen />
        </Suspense>
      </BrowserOnly>
    </UnsavedDataCache>
  )
}
