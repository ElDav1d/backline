import type { components } from '@/shared/api/schema'

type HealthResponse = components['schemas']['HealthResponse']

export const healthMock = {
  status: 'ok',
} satisfies HealthResponse
