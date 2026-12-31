import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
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

function withTheListFailingCountingReads() {
  server.use(
    http.get(`${API_BASE}/gig-sheets`, () => {
      listRead()
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

function withTheListNeverArrivingAgain() {
  server.use(
    http.get(`${API_BASE}/gig-sheets`, async () => {
      await delay('infinite')
    }),
  )
}

// Coming back to the tab is when the list is read again.
function comeBackToTheTab() {
  window.dispatchEvent(new Event('visibilitychange'))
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

// What Next keeps of the page while the person identifies themselves: the list
// they had and the refusal that sent them there.
it('keeps the mark of coming back identified until the list is read again', async () => {
  const view = render(<Page />)
  await screen.findByRole('list', { name: 'Próximos' })
  withoutSessionCountingReads()
  comeBackToTheTab()
  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalled()
  })
  withTheListNeverArrivingAgain()
  navigation.searchParams = new URLSearchParams({ identificado: '' })

  view.rerender(<Page />)

  expect(navigation.replace).not.toHaveBeenCalledWith('/')
})

it('keeps showing the list, without a failure, when reading it again fails', async () => {
  render(<Page />)
  const upcoming = await screen.findByRole('list', { name: 'Próximos' })
  withTheListFailingCountingReads()

  comeBackToTheTab()

  await waitFor(() => {
    expect(listRead).toHaveBeenCalled()
  })
  // Nothing on the screen tells that the read ended: a failure is given the
  // second a wait lasts to show up.
  const failure = await screen
    .findByText(/No se han podido cargar tus conciertos/)
    .catch(() => null)
  expect(failure).toBeNull()
  expect(upcoming).toBeVisible()
})
