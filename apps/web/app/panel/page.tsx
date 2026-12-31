import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PanelScreen } from '@/features/prototype'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'
import { UnsavedDataCache } from '@/shared/data-cache/DataCacheProvider'

// PROTOTYPE (#563), not to be merged. The panel of whoever organizes or rents.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function PanelPage() {
  return (
    <UnsavedDataCache>
      <BrowserOnly>
        <Suspense>
          <PanelScreen />
        </Suspense>
      </BrowserOnly>
    </UnsavedDataCache>
  )
}
