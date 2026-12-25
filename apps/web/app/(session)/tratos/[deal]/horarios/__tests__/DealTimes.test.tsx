import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  clickSet,
  typeDelivery,
  typePickup,
  typeReconfirmUntil,
} from './helpers'
import { closedMock } from './mocks'

function withPlanB(planB: object | null) {
  server.use(
    http.get(`${API_BASE}/deals/:deal`, () =>
      HttpResponse.json({ ...closedMock, plan_b: planB }),
    ),
  )
}

it('names the page after setting the times', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Fijar los horarios',
  })
  expect(title).toBeInTheDocument()
})

it('goes back to the deal without saving anything', async () => {
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Pantalla de bajo' })
  expect(back).toHaveAttribute('href', '/tratos/1')
})

it('says the deal in a sentence', async () => {
  render(<Page />)

  const sentence = await screen.findByText(
    'Juan trae su pantalla de bajo a La sala el sábado 19 de diciembre.',
  )
  expect(sentence).toBeInTheDocument()
})

it('starts with the time of delivery empty', async () => {
  render(<Page />)

  const delivery = await screen.findByLabelText('Entrega a las')
  expect(delivery).toHaveValue('')
})

it('starts with the last day to reconfirm empty', async () => {
  render(<Page />)

  const day = await screen.findByLabelText('Reconfirmar hasta el')
  expect(day).toHaveValue('')
})

it('says what the last day to reconfirm is for, with what the plan B plays with', async () => {
  render(<Page />)

  const help = await screen.findByText(
    'El último día en que el plan B todavía puede entrar. Si ese día Juan no ha reconfirmado, el trato se cancela y entra el plan B: se toca con la pantalla que hay en la sala.',
  )
  expect(help).toBeInTheDocument()
})

it('says the band that brings the piece in the plan B', async () => {
  withPlanB({ band: 'La primera banda', venue: false, played_with: null })
  render(<Page />)

  const help = await screen.findByText(
    'El último día en que el plan B todavía puede entrar. Si ese día Juan no ha reconfirmado, el trato se cancela y entra el plan B: La primera banda pone la pieza.',
  )
  expect(help).toBeInTheDocument()
})

it('says the venue brings the piece in the plan B', async () => {
  withPlanB({ band: null, venue: true, played_with: null })
  render(<Page />)

  const help = await screen.findByText(
    'El último día en que el plan B todavía puede entrar. Si ese día Juan no ha reconfirmado, el trato se cancela y entra el plan B: la sala pone la pieza.',
  )
  expect(help).toBeInTheDocument()
})

it('says only that the plan B enters when it was never asked', async () => {
  withPlanB(null)
  render(<Page />)

  const help = await screen.findByText(
    'El último día en que el plan B todavía puede entrar. Si ese día Juan no ha reconfirmado, el trato se cancela y entra el plan B.',
  )
  expect(help).toBeInTheDocument()
})

it('says an email will ask whoever rents the piece to reconfirm', async () => {
  render(<Page />)

  const consequence = await screen.findByText(
    'Al fijarlos, a Juan le llega un correo para que reconfirme.',
  )
  expect(consequence).toBeInTheDocument()
})

it('goes back to the deal once the times are set', async () => {
  render(<Page />)

  await typeDelivery('17:00')
  await typePickup('00:30')
  await typeReconfirmUntil('2026-12-17')
  await clickSet()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith('/tratos/1')
  })
})
