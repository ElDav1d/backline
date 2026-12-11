import { cacheLife } from 'next/cache'
import { apiUrl } from '@/shared/api/api-url'
import type { paths } from '@/shared/api/schema'

type Health =
  paths['/health']['get']['responses'][200]['content']['application/json']

// A public page is rendered on the server and served from its cache. The
// server talks to the API directly: only the browser goes through the web.
export async function readHealthOnServer(): Promise<Health> {
  'use cache'
  cacheLife('minutes')
  const response = await fetch(`${apiUrl()}/health`)
  if (!response.ok) throw new Error(`GET /health: ${String(response.status)}`)
  return (await response.json()) as Health
}
