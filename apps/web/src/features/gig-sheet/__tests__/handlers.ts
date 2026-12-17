import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { gigSheetMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/health`, () => HttpResponse.json({ status: 'ok' })),
  http.post(`${API_BASE}/gig-sheets`, () =>
    HttpResponse.json(gigSheetMock, { status: 201 }),
  ),
  http.get(`${API_BASE}/gig-sheets/:link`, () =>
    HttpResponse.json(gigSheetMock),
  ),
]
