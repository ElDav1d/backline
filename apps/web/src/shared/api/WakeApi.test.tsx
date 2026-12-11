import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { render, waitFor } from '@/testing/render'
import { API_BASE } from './api-base'
import { WakeApi } from './WakeApi'

let wokenUp = false

const server = setupServer(
  http.get(`${API_BASE}/health`, () => {
    wokenUp = true
    return HttpResponse.json({ status: 'ok' })
  }),
)

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

afterAll(() => {
  server.close()
})

// Nothing on the page shows it: the call itself is the behaviour.
it('calls the API through the web when a page opens, to wake it up', async () => {
  render(<WakeApi />)

  await waitFor(() => {
    expect(wokenUp).toBe(true)
  })
})
