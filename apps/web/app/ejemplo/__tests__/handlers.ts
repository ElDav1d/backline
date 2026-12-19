import { http, HttpResponse } from 'msw'
import { healthMock } from './mocks'

export const handlers = [
  http.get('http://api.test/health', () => HttpResponse.json(healthMock)),
]
