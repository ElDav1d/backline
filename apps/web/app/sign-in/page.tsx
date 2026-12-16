import { Suspense } from 'react'
import { SignInScreen } from '@/features/sign-in'
import { UnsavedDataCache } from '@/shared/data-cache/DataCacheProvider'

// The address carries the secret of the link, so the page is not rendered
// ahead: it reads it in the browser.
export default function SignInPage() {
  return (
    <UnsavedDataCache>
      <Suspense>
        <SignInScreen />
      </Suspense>
    </UnsavedDataCache>
  )
}
