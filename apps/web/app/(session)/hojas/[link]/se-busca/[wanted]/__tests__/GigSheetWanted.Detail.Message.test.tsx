import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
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
  expiredNoRepliesMock,
  expiredWithoutRepliesSheetMock,
  gigSheetMock,
  linkMock,
} from './mocks'

function withSheet(sheet: object) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
  )
}

function withThePieceBroughtBy(who: object) {
  const [piece] = expiredWithoutRepliesSheetMock.pieces
  withSheet({
    ...expiredWithoutRepliesSheetMock,
    pieces: [{ ...piece, ...who }],
  })
}

function withPlanB(planB: object | null) {
  const [piece] = expiredWithoutRepliesSheetMock.pieces
  withSheet({
    ...expiredWithoutRepliesSheetMock,
    pieces: [{ ...piece, wanted: { ...piece?.wanted, plan_b: planB } }],
  })
}

beforeEach(() => {
  // The deadline passed on the 12th, and the gig is on the 19th.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-14T10:00:00Z'))
  navigation.params = { link: linkMock, wanted: '7' }
  withSheet(expiredWithoutRepliesSheetMock)
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(expiredNoRepliesMock),
    ),
  )
})

afterEach(() => {
  vi.useRealTimers()
  deviceSharesNothing()
  deviceIsUnknown()
})

it('offers the message for the lineup once the deadline passed with no deal', async () => {
  render(<Page />)

  const block = await screen.findByRole('region', {
    name: 'Mensaje para las bandas del cartel',
  })
  const message = within(block).getByRole('blockquote')
  expect(message).toHaveTextContent(
    /^Cambio en el concierto del sábado 19 de diciembre en Venue A\. Pantalla de bajo: entra el plan B\. La hoja dice quién pone cada cosa: http:\/\/localhost:3000\/hojas\/Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v$/,
  )
  expect(block).toHaveTextContent(
    'Envíalo por donde soléis hablar. Lleva el enlace a la hoja.',
  )
})

it('leaves out of the message the phone and the email written in the plan B', async () => {
  withPlanB({
    provided_by: null,
    band: null,
    played_with: 'la de Luis, 633 333 333, luis@mail.test',
  })
  render(<Page />)

  const message = await screen.findByRole('blockquote')
  expect(message).not.toHaveTextContent('333')
  expect(message).not.toHaveTextContent('@')
})

it('still offers the message on the day of the gig, until it ends at the venue', async () => {
  vi.setSystemTime(new Date('2026-12-19T22:59:00Z'))
  render(<Page />)

  const share = await screen.findByRole('button', {
    name: 'Compartir el mensaje',
  })
  expect(share).toBeInTheDocument()
})

it('offers no message from the day after the gig', async () => {
  vi.setSystemTime(new Date('2026-12-19T23:00:00Z'))
  render(<Page />)

  await screen.findByRole('link', { name: 'Publicar otro «se busca»' })
  const share = screen.queryByRole('button', { name: 'Compartir el mensaje' })
  expect(share).not.toBeInTheDocument()
})

it.each([
  { who: 'another band', provider: { provided_by: 'band', band: 1 } },
  { who: 'the venue', provider: { provided_by: 'venue', band: null } },
])(
  'offers no message once $who brings the piece instead of the plan B',
  async ({ provider }) => {
    withThePieceBroughtBy(provider)
    render(<Page />)

    await screen.findByRole('link', { name: 'Publicar otro «se busca»' })
    const share = screen.queryByRole('button', { name: 'Compartir el mensaje' })
    expect(share).not.toBeInTheDocument()
  },
)

it('still offers the message when the band of the plan B is written in the sheet', async () => {
  withThePieceBroughtBy({ provided_by: 'band', band: 2 })
  render(<Page />)

  const share = await screen.findByRole('button', {
    name: 'Compartir el mensaje',
  })
  expect(share).toBeInTheDocument()
})

it('offers no message to a band of the lineup that opens it with the link of the sheet', async () => {
  const [piece] = expiredWithoutRepliesSheetMock.pieces
  withSheet({
    ...expiredWithoutRepliesSheetMock,
    pieces: [{ ...piece, actions: ['set_who_provides'] }],
    actions: ['read_gig_sheet', 'edit_piece'],
  })
  render(<Page />)

  const planB = await screen.findByText(
    'Entra el plan B: Band B pone la pieza.',
  )
  const share = screen.queryByRole('button', { name: 'Compartir el mensaje' })
  expect(planB).toBeInTheDocument()
  expect(share).not.toBeInTheDocument()
})

it('offers no message while the wanted admits replies', async () => {
  withSheet(gigSheetMock)
  render(<Page />)

  await screen.findByRole('button', { name: 'Compartir el enlace' })
  const share = screen.queryByRole('button', { name: 'Compartir el mensaje' })
  expect(share).not.toBeInTheDocument()
})

it('offers no message when the wanted was published without a plan B', async () => {
  withPlanB(null)
  render(<Page />)

  await screen.findByRole('link', { name: 'Publicar otro «se busca»' })
  const share = screen.queryByRole('button', { name: 'Compartir el mensaje' })
  expect(share).not.toBeInTheDocument()
})

it('shares the whole message with what a phone offers', async () => {
  const sent: unknown[] = []
  deviceIsAPhone()
  deviceShares(sent)
  render(<Page />)

  await clickShareMessage()

  await waitFor(() => {
    expect(sent).toEqual([
      {
        text: 'Cambio en el concierto del sábado 19 de diciembre en Venue A. Pantalla de bajo: entra el plan B. La hoja dice quién pone cada cosa: http://localhost:3000/hojas/Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v',
      },
    ])
  })
})

it('copies the whole message on a computer and says so, with the focus still on the button', async () => {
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
    'Cambio en el concierto del sábado 19 de diciembre en Venue A. Pantalla de bajo: entra el plan B. La hoja dice quién pone cada cosa: http://localhost:3000/hojas/Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v',
  )
  const share = screen.getByRole('button', { name: 'Compartir el mensaje' })
  expect(share).toHaveFocus()
})
