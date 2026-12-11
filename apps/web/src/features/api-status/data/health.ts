import { useQuery } from '@tanstack/react-query'
import { API_BASE } from '@/shared/api/api-base'
import type { paths } from '@/shared/api/schema'

type Health =
  paths['/health']['get']['responses'][200]['content']['application/json']

async function readHealth(): Promise<Health> {
  const response = await fetch(`${API_BASE}/health`)
  if (!response.ok) throw new Error(`GET /health: ${String(response.status)}`)
  return (await response.json()) as Health
}

export function useHealth() {
  return useQuery({ queryKey: ['health'], queryFn: readHealth })
}
