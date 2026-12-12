import type { components } from '@/shared/api/schema'

type Health = components['schemas']['HealthResponse']

export type ApiStatus = 'waiting' | 'up'

// Until the API answers there is nothing to show: it may be waking up.
export function apiStatusOf(health: Health | undefined): ApiStatus {
  return health ? 'up' : 'waiting'
}
