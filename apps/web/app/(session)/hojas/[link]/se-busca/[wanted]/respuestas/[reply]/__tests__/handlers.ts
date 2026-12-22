import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { gigSheetMock, repliesMock, sessionMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/gig-sheets/:link`, () =>
    HttpResponse.json(gigSheetMock),
  ),
  http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
    HttpResponse.json(repliesMock),
  ),
  http.get(`${API_BASE}/session`, () => HttpResponse.json(sessionMock)),
]
