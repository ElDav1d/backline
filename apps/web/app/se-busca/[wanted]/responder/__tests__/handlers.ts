import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { openWantedMock } from './mocks'

export const handlers = [
  http.get('http://api.test/wanted/:wanted', () =>
    HttpResponse.json(openWantedMock),
  ),
  http.post(`${API_BASE}/wanted/:wanted/replies`, () =>
    HttpResponse.json(openWantedMock),
  ),
]
