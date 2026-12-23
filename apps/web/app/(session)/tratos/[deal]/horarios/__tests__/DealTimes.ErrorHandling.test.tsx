import { server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  clickSet,
  typeDelivery,
  typePickup,
  typeReconfirmUntil,
} from './helpers'

function withSettingFailing() {
  server.use(
    http.put(`${API_BASE}/deals/:deal/times`, () =>
      HttpResponse.json({ code: 'email_not_sent' }, { status: 503 }),
    ),
  )
}

function withSettingPending() {
  server.use(
    http.put(`${API_BASE}/deals/:deal/times`, async () => {
      await delay('infinite')
      return HttpResponse.json({})
    }),
  )
}

const fill = async () => {
  await typeDelivery('17:00')
  await typePickup('00:30')
  await typeReconfirmUntil('2026-12-17')
}

beforeEach(() => {
  withSettingFailing()
})

it('says the times could not be set when it fails', async () => {
  render(<Page />)

  await fill()
  await clickSet()

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent(
    'No se han podido fijar los horarios. Lo escrito sigue aquí: vuelve a intentarlo.',
  )
})

it('moves the focus to the failure', async () => {
  render(<Page />)

  await fill()
  await clickSet()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert.parentElement).toHaveFocus()
  })
})

it('keeps what was written when it fails', async () => {
  render(<Page />)

  await fill()
  await clickSet()

  await screen.findByRole('alert')
  const pickup = screen.getByLabelText('Recogida a las')
  expect(pickup).toHaveValue('00:30')
})

it('waits while it sets the times', async () => {
  withSettingPending()
  render(<Page />)

  await fill()
  await clickSet()

  const waiting = await screen.findByRole('button', { name: 'Fijando…' })
  expect(waiting).toHaveAttribute('aria-disabled', 'true')
})
