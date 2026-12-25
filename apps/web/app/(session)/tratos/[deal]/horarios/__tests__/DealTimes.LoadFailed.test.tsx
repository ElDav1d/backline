import { server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'
import { closedMock } from './mocks'

function withTheDealNotLoading() {
  server.use(
    http.get(
      `${API_BASE}/deals/:deal`,
      () => new HttpResponse(null, { status: 500 }),
    ),
  )
}

function withTheDeal() {
  server.use(
    http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(closedMock)),
  )
}

beforeEach(() => {
  withTheDealNotLoading()
})

it('says the deal could not be loaded', async () => {
  render(<Page />)

  await screen.findByRole('button', { name: 'Volver a intentarlo' })
  const alert = screen.getByRole('alert')
  expect(alert).toHaveTextContent(
    'No se ha podido cargar el trato. Comprueba la conexión y vuelve a intentarlo.',
  )
})

it('names the page after the times when the deal could not be loaded', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Los horarios',
  })
  expect(title).toBeInTheDocument()
})

it('does not offer to set the times when the deal could not be loaded', async () => {
  render(<Page />)

  await screen.findByRole('button', { name: 'Volver a intentarlo' })
  const set = screen.queryByRole('button', { name: 'Fijar los horarios' })
  expect(set).not.toBeInTheDocument()
})

it('gives the form once the deal loads after trying again', async () => {
  render(<Page />)
  await screen.findByRole('button', { name: 'Volver a intentarlo' })
  withTheDeal()

  await clickTryAgain()

  const delivery = await screen.findByLabelText('Entrega a las')
  expect(delivery).toBeInTheDocument()
})
