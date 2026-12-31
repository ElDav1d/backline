import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickChange, typeDelivery } from './helpers'
import { reconfirmedMock, toReconfirmMock } from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

// A change after a reconfirmation is set only with the new time and without
// the last day.
function withTheChangeOfDelivery() {
  server.use(
    http.put(`${API_BASE}/deals/:deal/times`, async ({ request }) => {
      const sent = await request.json()
      const asWritten =
        JSON.stringify(sent) ===
        JSON.stringify({ delivery_time: '16:30', pickup_time: '00:30' })
      if (!asWritten) {
        return HttpResponse.json({ code: 'validation_failed' }, { status: 422 })
      }
      return HttpResponse.json(reconfirmedMock)
    }),
  )
}

it('names the page after changing the times once they are set', async () => {
  withDeal(toReconfirmMock)
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Cambiar los horarios',
  })
  expect(title).toBeInTheDocument()
})

it('starts with the time of delivery there is', async () => {
  withDeal(toReconfirmMock)
  render(<Page />)

  const delivery = await screen.findByLabelText('Entrega a las')
  expect(delivery).toHaveValue('17:00')
})

it('starts with the last day to reconfirm there is, before it is reconfirmed', async () => {
  withDeal(toReconfirmMock)
  render(<Page />)

  const day = await screen.findByLabelText('Reconfirmar hasta el')
  expect(day).toHaveValue('2026-12-17')
})

it('says the email to reconfirm comes again with the new times', async () => {
  withDeal(toReconfirmMock)
  render(<Page />)

  const consequence = await screen.findByText(
    'Al cambiarlos, a Juan le llega otra vez el correo para que reconfirme, con las horas y el plazo nuevos.',
  )
  expect(consequence).toBeInTheDocument()
})

it('does not ask the last day once the times were reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  await screen.findByLabelText('Entrega a las')
  const day = screen.queryByLabelText('Reconfirmar hasta el')
  expect(day).not.toBeInTheDocument()
})

it('says a change asks to reconfirm the new time once reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  const said = await screen.findByText(
    'Juan ya reconfirmó estas horas. Si cambias alguna, le llega un correo y tiene que reconfirmar la nueva.',
  )
  expect(said).toBeInTheDocument()
})

it('does not repeat the deal in its terms once the times were reconfirmed', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  await screen.findByLabelText('Entrega a las')
  const deal = screen.queryByText(
    'Juan trae su pantalla de bajo a La sala el sábado 19 de diciembre.',
  )
  expect(deal).not.toBeInTheDocument()
})

it('says the deal is not cancelled if there is no answer to a change', async () => {
  withDeal(reconfirmedMock)
  render(<Page />)

  const said = await screen.findByText(
    'Si no contesta, el trato no se cancela: lo verás «Sin reconfirmar» y tendrás que pegarle un toque.',
  )
  expect(said).toBeInTheDocument()
})

it('goes back to the deal once a time is changed', async () => {
  withDeal(reconfirmedMock)
  withTheChangeOfDelivery()
  render(<Page />)

  await typeDelivery('16:30')
  await clickChange()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith('/tratos/1')
  })
})

// The last day is not asked any more: one already gone must not stop the
// change.
it('changes a time once reconfirmed although the last day to reconfirm is over', async () => {
  vi.setSystemTime(new Date('2026-12-18T12:00:00Z'))
  withDeal(reconfirmedMock)
  withTheChangeOfDelivery()
  render(<Page />)

  await typeDelivery('16:30')
  await clickChange()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith('/tratos/1')
  })
})
