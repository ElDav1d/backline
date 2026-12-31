import type { Metadata } from 'next'
import { Suspense } from 'react'
import { EnterScreen } from '@/features/prototype'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'
import { UnsavedDataCache } from '@/shared/data-cache/DataCacheProvider'

// PROTOTYPE (#563), not to be merged. Entering with an account.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function EnterPage() {
  return (
    <UnsavedDataCache>
      <BrowserOnly>
        <Suspense>
          <EnterScreen />
        </Suspense>
      </BrowserOnly>
    </UnsavedDataCache>
  )
}
