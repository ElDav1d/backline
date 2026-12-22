import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { editedMock, gigSheetMock, repliesMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/gig-sheets/:link`, () =>
    HttpResponse.json(gigSheetMock),
  ),
  http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
    HttpResponse.json(repliesMock),
  ),
  http.put(`${API_BASE}/gig-sheets/:link/wanted/:wanted/deadline`, () =>
    HttpResponse.json(editedMock),
  ),
]
