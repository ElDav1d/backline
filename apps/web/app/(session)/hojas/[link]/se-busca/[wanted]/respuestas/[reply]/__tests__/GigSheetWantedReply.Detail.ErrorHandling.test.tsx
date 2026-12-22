import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'
import { linkMock, repliesMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
})

function withTheRepliesFailingOnce() {
  let failing = true
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () => {
      if (!failing) return HttpResponse.json(repliesMock)
      failing = false
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

function withTheRepliesFailing() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

it('says it could not load when the replies do not come', async () => {
  withTheRepliesFailing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar/i)
  })
})

it('says it could not load when the wanted has no such reply', async () => {
  navigation.params = { link: linkMock, wanted: '7', reply: '99' }
  render(<Page />)

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar/i)
  })
})

it('tries again when asked, once the replies did not come', async () => {
  withTheRepliesFailingOnce()
  render(<Page />)
  await screen.findByRole('alert')

  await clickTryAgain()

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  expect(title).toBeInTheDocument()
})
