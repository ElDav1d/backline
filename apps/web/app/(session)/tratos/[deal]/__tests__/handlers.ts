import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { closedMock, dealMock, gigSheetMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/gig-sheets/:link`, () =>
    HttpResponse.json(gigSheetMock),
  ),
  http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(closedMock)),
  http.post(`${API_BASE}/deals/:deal/link`, () => HttpResponse.json(dealMock)),
]
