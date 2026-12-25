import './setupTests'
import { expect, it } from 'vitest'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  clickSet,
  typeDelivery,
  typePickup,
  typeReconfirmUntil,
} from './helpers'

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

it('says at once that a time is missing and that the day is out of range', async () => {
  render(<Page />)

  await typePickup('00:30')
  await typeReconfirmUntil('2026-12-21')
  await clickSet()

  const delivery = await screen.findByLabelText('Entrega a las')
  const day = screen.getByLabelText('Reconfirmar hasta el')
  expect(delivery).toHaveAccessibleDescription('Pon la hora de entrega.')
  expect(day).toHaveAccessibleDescription(
    'Elige un día entre hoy y el sábado 19, el del concierto.',
  )
  await waitFor(() => {
    expect(delivery).toHaveFocus()
  })
})
