import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { healthMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/health`, () => HttpResponse.json(healthMock)),
]
