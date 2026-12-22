import { http, HttpResponse } from 'msw'
import { openWantedMock } from './mocks'

export const handlers = [
  http.get('http://api.test/wanted/:wanted', () =>
    HttpResponse.json(openWantedMock),
  ),
]
