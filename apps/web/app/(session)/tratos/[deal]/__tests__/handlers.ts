import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { closedMock, dealMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(closedMock)),
  http.post(`${API_BASE}/deals/:deal/link`, () => HttpResponse.json(dealMock)),
  http.post(
    '/se-busca/:wanted/regenerar',
    () => new HttpResponse(null, { status: 204 }),
  ),
]
