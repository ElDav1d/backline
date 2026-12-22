import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { closedMock, toReconfirmMock } from './mocks'

export const handlers = [
  http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(closedMock)),
  // Sets what the form sends only if it is what the person wrote in the
  // tests: the times 17:00 and 0:30, until the 17th.
  http.put(`${API_BASE}/deals/:deal/times`, async ({ request }) => {
    const sent = await request.json()
    const asWritten =
      JSON.stringify(sent) ===
      JSON.stringify({
        delivery_time: '17:00',
        pickup_time: '00:30',
        reconfirm_until: '2026-12-17',
      })
    if (!asWritten) {
      return HttpResponse.json({ code: 'validation_failed' }, { status: 422 })
    }
    return HttpResponse.json(toReconfirmMock)
  }),
]
