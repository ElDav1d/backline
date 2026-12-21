import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { gigSheetMock, publishedMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/gig-sheets/:link`, () =>
    HttpResponse.json(gigSheetMock),
  ),
  http.post(`${API_BASE}/gig-sheets/:link/pieces/:piece/wanted`, () =>
    HttpResponse.json(publishedMock, { status: 201 }),
  ),
]
