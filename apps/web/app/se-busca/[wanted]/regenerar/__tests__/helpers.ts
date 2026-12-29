import { cache, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { POST } from '../route'

// Asks the web to generate the page of wanted `wanted` again, and the board of
// the city that `query` says.
export function askToRegenerate(wanted: string, query = '') {
  return POST(
    new Request(`http://web.test/se-busca/${wanted}/regenerar${query}`, {
      method: 'POST',
    }),
    { params: Promise.resolve({ wanted }) },
  )
}

// Notes in `asked` the wanted whose page the route asks the web for.
export function withThePageAskedIn(asked: string[]) {
  server.use(
    http.get('http://web.test/se-busca/:wanted', ({ params }) => {
      asked.push(String(params.wanted))
      return HttpResponse.html('<h1>Se busca</h1>')
    }),
  )
}

// Notes in `order` what the route does and when: it expires what was saved,
// and it asks for the page.
export function withTheStepsNotedIn(order: string[]) {
  cache.revalidateTag.mockImplementation(() => order.push('expired'))
  server.use(
    http.get('http://web.test/se-busca/:wanted', () => {
      order.push('asked')
      return HttpResponse.html('<h1>Se busca</h1>')
    }),
  )
}

// The web fails when it is asked for the page.
export function withThePageFailing() {
  server.use(
    http.get('http://web.test/se-busca/:wanted', () =>
      HttpResponse.json({ code: 'api_asleep' }, { status: 500 }),
    ),
  )
}

// Notes in `asked` the city whose board the API is asked for.
export function withTheBoardAskedIn(asked: string[]) {
  server.use(
    http.get('http://api.test/board/:city', ({ params }) => {
      asked.push(String(params.city))
      return HttpResponse.json({ key: 'city-a', wanted: [] })
    }),
  )
}

// The API does not take the city, or fails.
export function withTheBoardAnswering(status: number) {
  server.use(
    http.get('http://api.test/board/:city', () =>
      HttpResponse.json({ code: 'any_code' }, { status }),
    ),
  )
}

export async function endTheAnswer() {
  for (const task of cache.afterTheAnswer) await task()
}
