import { Suspense } from 'react'
import { SignInScreen } from '@/features/sign-in'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'
import { UnsavedDataCache } from '@/shared/data-cache/DataCacheProvider'

// The address carries the secret of the link, so the page is not rendered
// ahead: it reads it in the browser.
export default function SignInPage() {
  return (
    <UnsavedDataCache>
      <BrowserOnly>
        <Suspense>
          <SignInScreen />
        </Suspense>
      </BrowserOnly>
    </UnsavedDataCache>
  )
}
