import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { dealMock } from './mocks'

export const handlers = [
  http.post(`${API_BASE}/deals/:deal/link`, () => HttpResponse.json(dealMock)),
]
