import type { components } from '@/shared/api/schema'
import { apiStatusOf } from './model/api-status'
import { ApiStatusView } from './views/ApiStatusView'

type HealthResponse = components['schemas']['HealthResponse']

export function ApiStatusPublicScreen({ health }: { health: HealthResponse }) {
  return <ApiStatusView status={apiStatusOf(health)} />
}
