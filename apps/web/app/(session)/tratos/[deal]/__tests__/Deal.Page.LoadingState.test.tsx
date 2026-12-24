import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { closedMock } from './mocks'

function withPendingDeal() {
  server.use(
    http.get(`${API_BASE}/deals/:deal`, async () => {
      await delay('infinite')
      return HttpResponse.json(closedMock)
    }),
  )
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
  withPendingDeal()
})

it('names the page «El trato» while the deal opens', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'El trato',
  })
  expect(title).toBeInTheDocument()
})

it('says the deal is opening while it has not arrived', async () => {
  render(<Page />)

  const opening = await screen.findByText(
    'Abriendo el trato. La primera vez puede tardar un minuto.',
  )
  expect(opening).toBeInTheDocument()
})

it('shows nothing of the deal while it has not arrived', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'El trato' })
  const agreed = screen.queryByRole('group', { name: 'Todo lo acordado' })
  expect(agreed).not.toBeInTheDocument()
})
