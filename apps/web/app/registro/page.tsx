import type { Metadata } from 'next'
import { Suspense } from 'react'
import { RegisterScreen } from '@/features/prototype'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'
import { UnsavedDataCache } from '@/shared/data-cache/DataCacheProvider'

// PROTOTYPE (#563), not to be merged. Registering an account.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function RegisterPage() {
  return (
    <UnsavedDataCache>
      <BrowserOnly>
        <Suspense>
          <RegisterScreen />
        </Suspense>
      </BrowserOnly>
    </UnsavedDataCache>
  )
}
