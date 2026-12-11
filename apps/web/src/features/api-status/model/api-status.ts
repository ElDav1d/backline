import type { components } from '@/shared/api/schema'

type HealthResponse = components['schemas']['HealthResponse']

export type ApiStatus = 'waiting' | 'up'

// Until the API answers there is nothing to show: it may be waking up.
export function apiStatusOf(health: HealthResponse | undefined): ApiStatus {
  return health ? 'up' : 'waiting'
}
