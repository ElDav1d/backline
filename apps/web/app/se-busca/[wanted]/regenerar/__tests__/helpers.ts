import { http, HttpResponse } from 'msw'
import { POST } from '../route'
import { server } from './setupTests'

// Asks the web to generate the page of wanted `wanted` again.
export function askToRegenerate(wanted: string) {
  return POST(
    new Request(`http://web.test/se-busca/${wanted}/regenerar`, {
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

// The web fails when it is asked for the page.
export function withThePageFailing() {
  server.use(
    http.get('http://web.test/se-busca/:wanted', () =>
      HttpResponse.json({ code: 'api_asleep' }, { status: 500 }),
    ),
  )
}
