import { texts } from '@/shared/texts/es'
import type { ApiStatus } from '../model/api-status'

export function ApiStatusView({ status }: { status: ApiStatus }) {
  return (
    <main>
      <h1>{texts.apiStatus.title}</h1>
      <p role="status">{texts.apiStatus[status]}</p>
    </main>
  )
}
