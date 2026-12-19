import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'

export const handlers = [
  http.post(
    `${API_BASE}/sign-in`,
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.post(
    `${API_BASE}/sign-in/code`,
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.post(
    `${API_BASE}/sign-in/link`,
    () => new HttpResponse(null, { status: 204 }),
  ),
]
