import type { components } from '@/shared/api/schema'
import { texts } from '@/shared/texts/es'
import { apiStatusOf } from '../model/api-status'
import { ApiStatusView } from '../views/ApiStatusView'

type Health = components['schemas']['HealthResponse']

export function ApiStatusPublicScreen({ health }: { health: Health }) {
  return (
    <ApiStatusView
      status={apiStatusOf(health)}
      link={{
        href: '/ejemplo/con-sesion',
        label: texts.apiStatus.toSessionScreen,
      }}
    />
  )
}
