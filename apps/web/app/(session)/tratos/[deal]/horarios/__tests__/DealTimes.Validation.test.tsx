import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  clickSet,
  typeDelivery,
  typePickup,
  typeReconfirmUntil,
} from './helpers'
import { closedMock, toReconfirmMock } from './mocks'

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

function acceptingAnyDay() {
  server.use(
    http.put(`${API_BASE}/deals/:deal/times`, () =>
      HttpResponse.json(toReconfirmMock),
    ),
  )
}

function withTheGigOn(gigDate: string) {
  server.use(
    http.get(`${API_BASE}/deals/:deal`, () =>
      HttpResponse.json({
        ...closedMock,
        terms: { ...closedMock.terms, gig_date: gigDate },
      }),
    ),
  )
}

async function setWithTheDay(day: string) {
  await typeDelivery('17:00')
  await typePickup('00:30')
  await typeReconfirmUntil(day)
  await clickSet()
}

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

it('names the month of the gig when it is not the one of today', async () => {
  withTheGigOn('2027-01-15')
  render(<Page />)

  await clickSet()

  const day = await screen.findByLabelText('Reconfirmar hasta el')
  expect(day).toHaveAccessibleDescription(
    'Elige un día entre hoy y el viernes 15 de enero, el del concierto.',
  )
})

// The venue is in Madrid, an hour ahead of UTC in December.
it.each([
  ['today', '2026-12-14T12:00:00Z', '2026-12-14'],
  ['the day of the gig', '2026-12-14T12:00:00Z', '2026-12-19'],
  ['today, just before midnight', '2026-12-14T22:59:00Z', '2026-12-14'],
  ['today, just after midnight', '2026-12-14T23:01:00Z', '2026-12-15'],
  ['the day of the gig, at its end', '2026-12-19T22:59:00Z', '2026-12-19'],
])('takes %s as the last day', async (_, now, day) => {
  vi.setSystemTime(new Date(now))
  acceptingAnyDay()
  render(<Page />)

  await setWithTheDay(day)

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith('/tratos/1')
  })
})

it.each([
  ['yesterday', '2026-12-14T12:00:00Z', '2026-12-13'],
  ['the day after the gig', '2026-12-14T12:00:00Z', '2026-12-20'],
  ['the day that just ended', '2026-12-14T23:01:00Z', '2026-12-14'],
])('does not send %s as the last day', async (_, now, day) => {
  vi.setSystemTime(new Date(now))
  acceptingAnyDay()
  render(<Page />)

  await setWithTheDay(day)

  const field = await screen.findByLabelText('Reconfirmar hasta el')
  expect(field).toHaveAttribute('aria-invalid', 'true')
  expect(navigation.push).not.toHaveBeenCalled()
})

// In the Canary Islands it is still the 14th when the 15th starts at the venue.
it('takes today from the venue, whatever the time zone of the device says', async () => {
  vi.setSystemTime(new Date('2026-12-14T23:01:00Z'))
  acceptingAnyDay()
  const before = process.env.TZ
  process.env.TZ = 'Atlantic/Canary'
  try {
    render(<Page />)

    await setWithTheDay('2026-12-14')
  } finally {
    process.env.TZ = before
  }

  const field = await screen.findByLabelText('Reconfirmar hasta el')
  expect(field).toHaveAttribute('aria-invalid', 'true')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('says in its field that the API does not take the day', async () => {
  withTheDayOutOfRange()
  render(<Page />)

  await setWithTheDay('2026-12-17')

  const day = await screen.findByLabelText('Reconfirmar hasta el')
  await waitFor(() => {
    expect(day).toHaveAccessibleDescription(
      'Elige un día entre hoy y el sábado 19, el del concierto.',
    )
  })
})
