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

function withPlanB(planB: object | null) {
  const [piece] = expiredWithoutRepliesSheetMock.pieces
  withSheet({
    ...expiredWithoutRepliesSheetMock,
    pieces: [{ ...piece, wanted: { ...piece?.wanted, plan_b: planB } }],
  })
}

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
  withSheet(expiredWithoutRepliesSheetMock)
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(expiredNoRepliesMock),
    ),
  )
})

afterEach(() => {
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
    /^Cambio en el concierto del sábado 19 de diciembre en Venue A: entra el plan B de pantalla de bajo\. La hoja dice quién pone cada cosa: http:\/\/localhost:3000\/hojas\/Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v$/,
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
        text: 'Cambio en el concierto del sábado 19 de diciembre en Venue A: entra el plan B de pantalla de bajo. La hoja dice quién pone cada cosa: http://localhost:3000/hojas/Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v',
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
    'Cambio en el concierto del sábado 19 de diciembre en Venue A: entra el plan B de pantalla de bajo. La hoja dice quién pone cada cosa: http://localhost:3000/hojas/Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v',
  )
  const share = screen.getByRole('button', { name: 'Compartir el mensaje' })
  expect(share).toHaveFocus()
})
