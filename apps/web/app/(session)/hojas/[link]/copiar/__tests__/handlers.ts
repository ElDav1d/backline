import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { copyMock, gigSheetMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/gig-sheets/:link`, () =>
    HttpResponse.json(gigSheetMock),
  ),
  http.post(`${API_BASE}/gig-sheets/:link/copies`, () =>
    HttpResponse.json(copyMock, { status: 201 }),
  ),
]
