import { server } from './setupTests'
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

function withTheDayOutOfRange() {
  server.use(
    http.put(`${API_BASE}/deals/:deal/times`, () =>
      HttpResponse.json(
        { code: 'reconfirm_until_out_of_range' },
        { status: 422 },
      ),
    ),
  )
}

it('asks for the time of delivery when it is missing', async () => {
  render(<Page />)

  await typePickup('00:30')
  await typeReconfirmUntil('2026-12-17')
  await clickSet()

  const delivery = await screen.findByLabelText('Entrega a las')
  expect(delivery).toHaveAccessibleDescription('Pon la hora de entrega.')
})

it('moves the focus to the time of delivery when both times are missing', async () => {
  render(<Page />)

  await typeReconfirmUntil('2026-12-17')
  await clickSet()

  const delivery = await screen.findByLabelText('Entrega a las')
  await waitFor(() => {
    expect(delivery).toHaveFocus()
  })
})

it('asks for the time of pickup when it is missing', async () => {
  render(<Page />)

  await typeDelivery('17:00')
  await typeReconfirmUntil('2026-12-17')
  await clickSet()

  const pickup = await screen.findByLabelText('Recogida a las')
  expect(pickup).toHaveAccessibleDescription('Pon la hora de recogida.')
})

it('marks the time of pickup as invalid when it is missing', async () => {
  render(<Page />)

  await typeDelivery('17:00')
  await typeReconfirmUntil('2026-12-17')
  await clickSet()

  const pickup = await screen.findByLabelText('Recogida a las')
  expect(pickup).toHaveAttribute('aria-invalid', 'true')
})

it('asks for a day up to the gig when the last day to reconfirm is missing', async () => {
  render(<Page />)

  await typeDelivery('17:00')
  await typePickup('00:30')
  await clickSet()

  const day = await screen.findByLabelText('Reconfirmar hasta el')
  expect(day).toHaveAccessibleDescription(
    'Elige un día entre hoy y el sábado 19, el del concierto.',
  )
})

it('asks for a day up to the gig when the last day does not fall before it', async () => {
  withTheDayOutOfRange()
  render(<Page />)

  await typeDelivery('17:00')
  await typePickup('00:30')
  await typeReconfirmUntil('2026-12-21')
  await clickSet()

  const day = await screen.findByLabelText('Reconfirmar hasta el')
  await waitFor(() => {
    expect(day).toHaveAccessibleDescription(
      'Elige un día entre hoy y el sábado 19, el del concierto.',
    )
  })
})

it('keeps the day that was written when it does not fall before the gig', async () => {
  withTheDayOutOfRange()
  render(<Page />)

  await typeDelivery('17:00')
  await typePickup('00:30')
  await typeReconfirmUntil('2026-12-21')
  await clickSet()

  const day = await screen.findByLabelText('Reconfirmar hasta el')
  expect(day).toHaveValue('2026-12-21')
})

it('moves the focus to the time of pickup when it is missing', async () => {
  render(<Page />)

  await typeDelivery('17:00')
  await typeReconfirmUntil('2026-12-17')
  await clickSet()

  const pickup = await screen.findByLabelText('Recogida a las')
  await waitFor(() => {
    expect(pickup).toHaveFocus()
  })
})

it('moves the focus to the last day when it does not fall before the gig', async () => {
  withTheDayOutOfRange()
  render(<Page />)

  await typeDelivery('17:00')
  await typePickup('00:30')
  await typeReconfirmUntil('2026-12-21')
  await clickSet()

  const day = await screen.findByLabelText('Reconfirmar hasta el')
  await waitFor(() => {
    expect(day).toHaveFocus()
  })
})
