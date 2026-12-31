import type { Metadata } from 'next'
import { Suspense } from 'react'
import { GoogleScreen } from '@/features/prototype'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'
import { UnsavedDataCache } from '@/shared/data-cache/DataCacheProvider'

// PROTOTYPE (#563), not to be merged. SIMULATED: the entry with Google.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function GooglePage() {
  return (
    <UnsavedDataCache>
      <BrowserOnly>
        <Suspense>
          <GoogleScreen />
        </Suspense>
      </BrowserOnly>
    </UnsavedDataCache>
  )
}
