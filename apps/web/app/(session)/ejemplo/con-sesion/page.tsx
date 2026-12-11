import { ApiStatusScreen } from '@/features/api-status'
import { BrowserOnly } from '@/shared/data-cache/BrowserOnly'

export default function SessionExamplePage() {
  return (
    <BrowserOnly>
      <ApiStatusScreen />
    </BrowserOnly>
  )
}
