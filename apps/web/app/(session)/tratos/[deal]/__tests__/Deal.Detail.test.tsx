import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { DATA_CACHE_KEY } from '@/shared/data-cache/data-cache-key'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { dealMock, tokenMock } from './mocks'

// Keeps what the page sends to open the link.
function withLinkRecorded() {
  const sent: unknown[] = []
  server.use(
    http.post(`${API_BASE}/deals/:deal/link`, async ({ request }) => {
      sent.push(await request.json())
      return HttpResponse.json({ code: 'link_expired' }, { status: 400 })
    }),
  )
  return sent
}

function withTheSheetWithoutAddress() {
  server.use(
    http.post(`${API_BASE}/deals/:deal/link`, () =>
      HttpResponse.json({
        ...dealMock,
        terms: { ...dealMock.terms, address: null },
      }),
    ),
  )
}

beforeEach(() => {
  navigation.params = { deal: '1' }
})

it('opens the link of the email with its token', async () => {
  const sent = withLinkRecorded()
  render(<Page />)

  await waitFor(() => {
    expect(sent).toEqual([{ token: tokenMock }])
  })
})

it('says it has been chosen', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Te han elegido',
  })
  expect(title).toBeInTheDocument()
})

it('says the deal in a sentence', async () => {
  render(<Page />)

  const deal = await screen.findByText(
    'Llevas tu pantalla de bajo a Venue A, en City A, el sábado 19 de diciembre. Cobras 40 € en mano.',
  )
  expect(deal).toBeInTheDocument()
})

it('says whoever organizes pays, and never which bands do', async () => {
  render(<Page />)

  const paid = await screen.findByText(
    '40 €, en mano al entregar. Te los paga Organizer A, que organiza.',
  )
  expect(paid).toBeInTheDocument()
})

it('says whoever organizes answers for what breaks', async () => {
  render(<Page />)

  const broken = await screen.findByText(
    'Si algo se rompe, responde Organizer A.',
  )
  expect(broken).toBeInTheDocument()
})

it('shows the piece whoever replied wrote, and how it is', async () => {
  render(<Page />)

  const piece = await screen.findByText(
    'Pantalla de bajo 4×10, a 8 Ω. Con ruedas.',
  )
  expect(piece).toBeInTheDocument()
})

it('says where and when the piece is handed over', async () => {
  render(<Page />)

  const handOver = await screen.findByText(
    'En Venue A, Street A, 1, City A. Se entrega antes de la prueba de sonido y se recoge al acabar. Las horas se fijan unos días antes.',
  )
  expect(handOver).toBeInTheDocument()
})

it('says only whoever organizes will see whom to call', async () => {
  render(<Page />)

  const said = await screen.findByText(
    'Solo lo verá Organizer A, que organiza, para el día del concierto.',
  )
  expect(said).toBeInTheDocument()
})

it('says the deal is registered in the name of whoever accepts it', async () => {
  render(<Page />)

  const said = await screen.findByText(
    'Al aceptar, el trato queda registrado a tu nombre, con tu correo supplier-a@mail.test y la fecha de hoy.',
  )
  expect(said).toBeInTheDocument()
})

it('leads to saying it cannot be brought', async () => {
  render(<Page />)

  const decline = await screen.findByRole('link', {
    name: 'No puedo llevarla',
  })
  expect(decline).toHaveAttribute(
    'href',
    `/tratos/1/no-puedo?token=${tokenMock}`,
  )
})

it('does not keep the token of the link on the device', async () => {
  render(<Page />)

  await screen.findByRole('link', { name: 'No puedo llevarla' })

  // What a screen read is saved within a second: longer than that, the token
  // never shows up in what is kept.
  let kept = true
  try {
    await waitFor(
      () => {
        expect(localStorage.getItem(DATA_CACHE_KEY) ?? '').toContain(tokenMock)
      },
      { timeout: 2000 },
    )
  } catch {
    kept = false
  }
  expect(kept).toBe(false)
})

it('says where the piece is handed over without the address the sheet lacks', async () => {
  withTheSheetWithoutAddress()
  render(<Page />)

  const handOver = await screen.findByText(
    'En Venue A, City A. Se entrega antes de la prueba de sonido y se recoge al acabar. Las horas se fijan unos días antes.',
  )
  expect(handOver).toBeInTheDocument()
})
