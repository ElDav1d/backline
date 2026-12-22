import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { editedMock, gigSheetMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/gig-sheets/:link`, () =>
    HttpResponse.json(gigSheetMock),
  ),
  http.put(`${API_BASE}/gig-sheets/:link/wanted/:wanted/deadline`, () =>
    HttpResponse.json(editedMock),
  ),
  http.put(`${API_BASE}/gig-sheets/:link/wanted/:wanted/plan-b`, () =>
    HttpResponse.json(editedMock),
  ),
]
