import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { coveredSheetMock, gigSheetMock, repliesMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/gig-sheets/:link`, () =>
    HttpResponse.json(gigSheetMock),
  ),
  http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
    HttpResponse.json(repliesMock(2)),
  ),
  http.put(`${API_BASE}/gig-sheets/:link/pieces/:piece/provider`, () =>
    HttpResponse.json(coveredSheetMock),
  ),
]
