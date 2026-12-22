import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'

// The deal does not arrive, and counts how many times it was tried.
function withTheDealFailing() {
  const tries: number[] = []
  server.use(
    http.get(`${API_BASE}/deals/:deal`, () => {
      tries.push(tries.length + 1)
      return new HttpResponse(null, { status: 500 })
    }),
  )
  return tries
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
})

it('says the deal could not be loaded', async () => {
  withTheDealFailing()
  render(<Page />)

  const notice = await screen.findByText(
    'No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
})

it('announces the failure as an alert', async () => {
  withTheDealFailing()
  render(<Page />)

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('No se ha podido cargar el trato.')
})

it('shows no state of the deal when it could not be loaded', async () => {
  withTheDealFailing()
  render(<Page />)

  await screen.findByRole('alert')
  const label = screen.queryByText('Cerrado')
  expect(label).not.toBeInTheDocument()
})

it('reads the deal again when asked to try again', async () => {
  const tries = withTheDealFailing()
  render(<Page />)

  await clickTryAgain()

  await waitFor(() => {
    expect(tries).toHaveLength(2)
  })
})
