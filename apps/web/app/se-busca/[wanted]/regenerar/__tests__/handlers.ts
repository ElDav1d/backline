import { http, HttpResponse } from 'msw'

// The page of the wanted, which the route asks the web for once it has
// expired what was saved, and the board of its city, from the API.
export const handlers = [
  http.get('http://web.test/se-busca/:wanted', () =>
    HttpResponse.html('<h1>Se busca</h1>'),
  ),
  http.get('http://api.test/board/:city', () =>
    HttpResponse.json({ key: 'city-a', wanted: [] }),
  ),
]
