import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
import { chooseOutcome, clickMark, tickReason } from './helpers'
import {
  organizerAfterGigMock,
  organizerMarkedFailedMock,
  organizerMarkedFailedWithNoteMock,
  organizerMarkedFulfilledMock,
} from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

function withMarking(read: object) {
  const sent: unknown[] = []
  server.use(
    http.post(`${API_BASE}/deals/:deal/outcome`, async ({ request }) => {
      sent.push(await request.json())
      withDeal(read)
      return HttpResponse.json(read)
    }),
  )
  return sent
}

// The page is read: it asks the question about whoever rents the piece.
async function pageIsRead() {
  return screen.findByRole('heading', {
    level: 2,
    name: '¿Cumplió Juan con lo acordado?',
  })
}

async function theMarkedSentenceIs(text: string) {
  await waitFor(() => {
    const sentence = screen.getByText(text)
    expect(sentence).toBeInTheDocument()
  })
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
  withDeal(organizerAfterGigMock)
})

it('asks whether whoever rents the piece fulfilled the deal', async () => {
  render(<Page />)

  const question = await pageIsRead()
  expect(question).toBeInTheDocument()
})

it('says the day of the gig, strong, and the deal that was made', async () => {
  render(<Page />)

  await pageIsRead()
  const day = screen.getByText('El concierto fue el sábado 19 de diciembre.')
  expect(day.nextElementSibling).toHaveTextContent(
    'El trato: Juan traía su pantalla de bajo y cobraba 40 € en mano.',
  )
})

it('says what fulfilling is for whoever organizes', async () => {
  render(<Page />)

  await pageIsRead()
  const whatIs = screen.getByText(
    'Trajo su pantalla de bajo a su hora y tal como dijo.',
  )
  expect(whatIs).toBeInTheDocument()
})

it('promises that whoever rents the piece does not see it', async () => {
  render(<Page />)

  await pageIsRead()
  const promise = screen.getByText(
    'Se guarda con el trato. Juan no lo ve, ni nadie de fuera. No se puede cambiar después.',
  )
  expect(promise).toBeInTheDocument()
})

it('asks what failed, with the reasons of whoever organizes', async () => {
  render(<Page />)

  await chooseOutcome('No, falló')

  const group = await screen.findByRole('group', {
    name: '¿Qué falló? Marca todo lo que pasó.',
  })
  const notBrought = within(group).getByRole('checkbox', {
    name: 'No trajo la pieza',
  })
  const late = within(group).getByRole('checkbox', { name: 'Llegó tarde' })
  const notAsDescribed = within(group).getByRole('checkbox', {
    name: 'La pieza no era como la describió',
  })
  const notWorking = within(group).getByRole('checkbox', {
    name: 'La pieza no funcionaba bien',
  })
  const other = within(group).getByRole('checkbox', { name: 'Otro motivo' })
  const boxes = within(group).getAllByRole('checkbox')
  expect(boxes).toEqual([notBrought, late, notAsDescribed, notWorking, other])
})

it('sends the reasons of whoever organizes', async () => {
  const sent = withMarking(organizerMarkedFailedMock)
  render(<Page />)

  await chooseOutcome('No, falló')
  await tickReason('Llegó tarde')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que Juan falló, el domingo 20 de diciembre: no trajo la pieza y llegó tarde.',
  )
  expect(sent).toEqual([
    { outcome: 'failed', reasons: ['arrived_late'], note: '' },
  ])
})

it('sends that whoever rents the piece fulfilled', async () => {
  const sent = withMarking(organizerMarkedFulfilledMock)
  render(<Page />)

  await chooseOutcome('Sí, cumplió')
  await clickMark()

  await theMarkedSentenceIs(
    'Marcaste que Juan cumplió, el domingo 20 de diciembre. Así da gusto.',
  )
  expect(sent).toEqual([{ outcome: 'fulfilled', reasons: [], note: '' }])
})

it('says what was marked, once they marked that whoever rents the piece fulfilled', async () => {
  withDeal(organizerMarkedFulfilledMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que Juan cumplió, el domingo 20 de diciembre. Así da gusto.',
  )
})

it('says what was marked when they marked that it failed, with the reasons', async () => {
  withDeal(organizerMarkedFailedMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que Juan falló, el domingo 20 de diciembre: no trajo la pieza y llegó tarde.',
  )
})

it('says the text that whoever organizes wrote, under the sentence', async () => {
  withDeal(organizerMarkedFailedWithNoteMock)
  render(<Page />)

  await theMarkedSentenceIs(
    'Marcaste que Juan falló, el domingo 20 de diciembre: no trajo la pieza y algo más.',
  )
  const sentence = screen.getByText(/Marcaste que Juan falló/)
  expect(sentence.nextElementSibling).toHaveTextContent(
    'Escribiste: «Avisó una hora antes.»',
  )
})

it('asks to choose one of the two when it is sent without choosing', async () => {
  render(<Page />)

  await clickMark()

  const message = await screen.findByText('Elige una de las dos.')
  expect(message).toBeInTheDocument()
})

it('does not lead to the times the day after the gig', async () => {
  render(<Page />)

  await pageIsRead()
  const change = screen.queryByRole('link', { name: 'Cambiar los horarios' })
  expect(change).not.toBeInTheDocument()
})

it('has no times to read the day after the gig', async () => {
  render(<Page />)

  await pageIsRead()
  const delivery = screen.queryByText('Entrega a las')
  expect(delivery).not.toBeInTheDocument()
})
