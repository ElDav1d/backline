import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { organizerChosenMock } from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// Whoever organizes may open the page of a deal that whoever was chosen has not
// accepted yet.
beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
  withDeal(organizerChosenMock)
})

it('does not say the deal is closed before it is accepted', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const closed = screen.queryByText('Cerrado')
  expect(closed).not.toBeInTheDocument()
})

it('does not say the deal is cancelled before it is accepted', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const cancelled = screen.queryByText('Cancelado')
  expect(cancelled).not.toBeInTheDocument()
})

it('does not give anything as agreed before it is accepted', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const agreed = screen.queryByRole('group', { name: 'Todo lo acordado' })
  expect(agreed).not.toBeInTheDocument()
})

it('does not lead to the times before it is accepted', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const times = screen.queryByRole('link', { name: /los horarios$/ })
  expect(times).not.toBeInTheDocument()
})
