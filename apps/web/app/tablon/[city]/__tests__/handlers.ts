import { http, HttpResponse } from 'msw'
import { boardMock } from './mocks'

export const handlers = [
  http.get('http://api.test/board/:city', () => HttpResponse.json(boardMock)),
]
