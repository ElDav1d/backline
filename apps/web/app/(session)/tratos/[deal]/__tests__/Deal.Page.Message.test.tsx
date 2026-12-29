import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
import {
  clickShareMessage,
  deviceIsAComputer,
  deviceIsAPhone,
  deviceIsUnknown,
  deviceShares,
  deviceSharesNothing,
  pressShareMessageWithTheKeyboard,
} from './helpers'
import {
  notReconfirmedMock,
  organizerCancelledMock,
  organizerClosedMock,
  organizerNotReconfirmedMock,
  organizerReconfirmedMock,
  organizerToReconfirmAgainMock,
  organizerToReconfirmMock,
  toReconfirmMock,
} from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
})

afterEach(() => {
  deviceSharesNothing()
  deviceIsUnknown()
})

it('offers the message for the lineup when the deal was not reconfirmed', async () => {
  withDeal(organizerNotReconfirmedMock)
  render(<Page />)

  const block = await screen.findByRole('region', {
    name: 'Mensaje para las bandas del cartel',
  })
  const message = within(block).getByRole('blockquote')
  expect(message).toHaveTextContent(
    /^Cambio en el concierto del sábado 19 de diciembre en La sala: entra el plan B de pantalla de bajo\. La hoja dice quién pone cada cosa: http:\/\/localhost:3000\/hojas\/sheet-link-a$/,
  )
  expect(block).toHaveTextContent(
    'Envíalo por donde soléis hablar. Lleva el enlace a la hoja.',
  )
})

it('offers the message for the lineup when a party cancelled the deal', async () => {
  withDeal(organizerCancelledMock)
  render(<Page />)

  const block = await screen.findByRole('region', {
    name: 'Mensaje para las bandas del cartel',
  })
  const message = within(block).getByRole('blockquote')
  expect(message).toHaveTextContent(/entra el plan B de pantalla de bajo\./)
})

it('names no venue in the message when the sheet has none', async () => {
  withDeal({
    ...organizerNotReconfirmedMock,
    terms: { ...organizerNotReconfirmedMock.terms, venue: null },
  })
  render(<Page />)

  const message = await screen.findByRole('blockquote')
  expect(message).toHaveTextContent(
    /^Cambio en el concierto del sábado 19 de diciembre: entra el plan B/,
  )
})

it('leaves out of the message the phone and the email written in the plan B', async () => {
  withDeal({
    ...organizerNotReconfirmedMock,
    plan_b: {
      band: null,
      venue: false,
      played_with: 'la de Luis, 633 333 333, luis@mail.test',
    },
  })
  render(<Page />)

  const message = await screen.findByRole('blockquote')
  expect(message).not.toHaveTextContent('333')
  expect(message).not.toHaveTextContent('@')
})

it('offers the message to ask for the reconfirmation, with its last day', async () => {
  withDeal(organizerToReconfirmMock)
  render(<Page />)

  const block = await screen.findByRole('region', {
    name: 'Mensaje para Juan',
  })
  const message = within(block).getByRole('blockquote')
  expect(message).toHaveTextContent(
    /^Falta que reconfirmes el trato de pantalla de bajo para el concierto del sábado 19 de diciembre en La sala\. Tienes hasta el jueves 17 de diciembre\. Se hace aquí: http:\/\/localhost:3000\/tratos\/1$/,
  )
  expect(block).toHaveTextContent(
    'Si no contesta al correo, envíaselo por donde soléis hablar. Lleva el enlace al trato.',
  )
})

it('offers the message to ask for the new time, without a last day', async () => {
  withDeal(organizerToReconfirmAgainMock)
  render(<Page />)

  const block = await screen.findByRole('region', {
    name: 'Mensaje para Juan',
  })
  const message = within(block).getByRole('blockquote')
  expect(message).toHaveTextContent(
    /^He cambiado un horario del trato de pantalla de bajo para el concierto del sábado 19 de diciembre en La sala\. Falta que reconfirmes la nueva hora\. Se hace aquí: http:\/\/localhost:3000\/tratos\/1$/,
  )
})

it('leaves the phones of both parties out of the message to reconfirm', async () => {
  withDeal({ ...organizerToReconfirmMock, organizer_phone: '611 111 111' })
  render(<Page />)

  const message = await screen.findByRole('blockquote')
  expect(message).not.toHaveTextContent(/611|622/)
  expect(message).not.toHaveTextContent('@')
})

it.each([
  { when: 'before the times are set', deal: organizerClosedMock },
  { when: 'once it is reconfirmed', deal: organizerReconfirmedMock },
  {
    when: 'after the gig, even if it was never reconfirmed',
    deal: { ...organizerToReconfirmMock, state: 'after_gig' },
  },
])('offers no message $when', async ({ deal }) => {
  withDeal(deal)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
  const share = screen.queryByRole('button', { name: 'Compartir el mensaje' })
  expect(share).not.toBeInTheDocument()
})

it.each([
  { when: 'to reconfirm', deal: toReconfirmMock },
  { when: 'cancelled', deal: notReconfirmedMock },
])(
  'offers no message to whoever rents the piece in a deal $when',
  async ({ deal }) => {
    withDeal(deal)
    render(<Page />)

    await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })
    const share = screen.queryByRole('button', { name: 'Compartir el mensaje' })
    expect(share).not.toBeInTheDocument()
  },
)

it('shares the whole message with what a phone offers', async () => {
  const sent: unknown[] = []
  withDeal(organizerToReconfirmMock)
  deviceIsAPhone()
  deviceShares(sent)
  render(<Page />)

  await clickShareMessage()

  await waitFor(() => {
    expect(sent).toEqual([
      {
        text: 'Falta que reconfirmes el trato de pantalla de bajo para el concierto del sábado 19 de diciembre en La sala. Tienes hasta el jueves 17 de diciembre. Se hace aquí: http://localhost:3000/tratos/1',
      },
    ])
  })
})

it('copies the whole message on a computer and says so, with the focus still on the button', async () => {
  withDeal(organizerNotReconfirmedMock)
  deviceIsAComputer()
  deviceShares([])
  render(<Page />)

  await pressShareMessageWithTheKeyboard()

  const block = screen.getByRole('region', {
    name: 'Mensaje para las bandas del cartel',
  })
  await waitFor(() => {
    const said = within(block)
      .getAllByRole('status')
      .map((status) => status.textContent)
    expect(said).toContain('Mensaje copiado.')
  })
  const copied = await navigator.clipboard.readText()
  expect(copied).toBe(
    'Cambio en el concierto del sábado 19 de diciembre en La sala: entra el plan B de pantalla de bajo. La hoja dice quién pone cada cosa: http://localhost:3000/hojas/sheet-link-a',
  )
  const share = screen.getByRole('button', { name: 'Compartir el mensaje' })
  expect(share).toHaveFocus()
})
