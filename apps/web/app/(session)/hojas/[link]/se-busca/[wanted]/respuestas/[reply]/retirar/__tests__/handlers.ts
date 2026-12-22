import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { chosenRepliesMock, gigSheetMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/gig-sheets/:link`, () =>
    HttpResponse.json(gigSheetMock),
  ),
  http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
    HttpResponse.json(chosenRepliesMock),
  ),
]
