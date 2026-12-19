import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { gigSheetMock } from './mocks'

export const handlers = [
  http.post(`${API_BASE}/gig-sheets`, () =>
    HttpResponse.json(gigSheetMock, { status: 201 }),
  ),
]
