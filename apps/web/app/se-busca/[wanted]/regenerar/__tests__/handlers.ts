import { http, HttpResponse } from 'msw'

// The page of the wanted, which the route asks the web for once it has
// expired what was saved.
export const handlers = [
  http.get('http://web.test/se-busca/:wanted', () =>
    HttpResponse.html('<h1>Se busca</h1>'),
  ),
]
