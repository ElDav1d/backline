import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, waitFor } from '@/testing/render'
import Layout from '../layout'
import Page from '../page'

const listRead = vi.fn()

function withoutSessionCountingReads() {
  server.use(
    http.get(`${API_BASE}/gig-sheets`, () => {
      listRead()
      return HttpResponse.json({ code: 'not_signed_in' }, { status: 401 })
    }),
  )
}

// The layout brings the data cache of production: the one `render` mounts
// around it never tries a read again, whatever the answer.
it('asks once for a list refused for want of a session', async () => {
  withoutSessionCountingReads()
  render(
    <Layout>
      <Page />
    </Layout>,
  )

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalled()
  })

  expect(listRead).toHaveBeenCalledTimes(1)
})
