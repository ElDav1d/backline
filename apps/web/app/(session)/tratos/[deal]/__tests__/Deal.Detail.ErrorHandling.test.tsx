import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'

// The link does not open, and counts how many times it was tried.
function withTheLinkFailing() {
  const tries: number[] = []
  server.use(
    http.post(`${API_BASE}/deals/:deal/link`, () => {
      tries.push(tries.length + 1)
      return HttpResponse.json(
        { code: 'internal_server_error' },
        { status: 500 },
      )
    }),
  )
  return tries
}

beforeEach(() => {
  navigation.params = { deal: '1' }
})

it('says the deal could not be loaded', async () => {
  withTheLinkFailing()
  render(<Page />)

  const notice = await screen.findByText(
    'No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
})

it('opens the link again when asked to try again', async () => {
  const tries = withTheLinkFailing()
  render(<Page />)
  await screen.findByRole('button', { name: 'Volver a intentarlo' })
  const before = tries.length

  await clickTryAgain()

  await waitFor(() => {
    expect(tries).toHaveLength(before + 1)
  })
})
