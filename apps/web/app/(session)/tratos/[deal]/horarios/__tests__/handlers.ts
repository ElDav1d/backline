import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { closedMock, toReconfirmMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(closedMock)),
  http.put(`${API_BASE}/deals/:deal/times`, () =>
    HttpResponse.json(toReconfirmMock),
  ),
]
