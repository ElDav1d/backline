import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { render, screen, within } from '@/testing/render'
import Page from '../page'
import { clickLink } from './helpers'
import {
  bassCabinetMock,
  drumKitMock,
  gigSheetMock,
  guitarComboMock,
  gigSheetWithPiecesMock,
  linkMock,
  microphoneStandMock,
} from './mocks'

function withTheLink() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

function withPieces() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(gigSheetWithPiecesMock),
    ),
  )
}

function withEveryPieceSolved() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({
        ...gigSheetWithPiecesMock,
        pieces: gigSheetWithPiecesMock.pieces.slice(1, 4),
      }),
    ),
  )
}

function withoutPieces() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({
        ...gigSheetMock,
        actions: ['read_gig_sheet', 'edit_piece'],
      }),
    ),
  )
}

it('counts what is missing before the lists', async () => {
  withTheLink()
  withPieces()
  render(<Page />)

  const sentence = await screen.findByText('Faltan 2 piezas de 5. Queda faena.')
  expect(sentence).toBeInTheDocument()
})

it('puts the uncovered pieces first, each one saying it has nobody', async () => {
  withTheLink()
  withPieces()
  render(<Page />)

  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetNadie la pone todavíaSin cubrir',
    'Microphone standNadie la pone todavíaSin cubrir',
  ])
})

it('shows what is solved below, with its word and who provides it', async () => {
  withTheLink()
  withPieces()
  render(<Page />)

  const solved = await screen.findByRole('list', { name: 'Resueltas' })
  const rows = within(solved).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Guitar comboBand B trae el suyoViaja',
    'Drum kitLa pone Band ACubierta',
    'Stage monitorsLa pone la salaCubierta',
  ])
})

it('lists the uncovered before the solved', async () => {
  withTheLink()
  withPieces()
  render(<Page />)

  await screen.findByRole('list', { name: 'Sin cubrir' })
  const titles = screen.getAllByRole('heading', { level: 2 })
  expect(titles.map((title) => title.textContent)).toEqual([
    'Sin cubrir',
    'Resueltas',
  ])
})

it('celebrates when every piece is solved, with no list of the uncovered', async () => {
  withTheLink()
  withEveryPieceSolved()
  render(<Page />)

  const sentence = await screen.findByText('Todo resuelto. Mucha mierda.')
  const uncovered = screen.queryByRole('list', { name: 'Sin cubrir' })
  expect(sentence).toBeInTheDocument()
  expect(uncovered).not.toBeInTheDocument()
})

it('asks to add the first piece when the sheet has none', async () => {
  withTheLink()
  withoutPieces()
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 2,
    name: 'Las piezas',
  })
  const invitation = screen.getByText(/todavía no hay ninguna/i)
  const add = screen.getByRole('link', { name: 'Añadir una pieza' })
  expect(title).toBeInTheDocument()
  expect(invitation).toBeInTheDocument()
  expect(add).toHaveAttribute('href', `/hojas/${linkMock}/piezas/nueva`)
})

it('links each piece to its own page', async () => {
  withTheLink()
  withPieces()
  render(<Page />)

  const piece = await screen.findByRole('link', { name: 'Drum kit' })
  expect(piece).toHaveAttribute('href', `/hojas/${linkMock}/piezas/3`)
})

it('goes to a piece without loading the page again when its row is pressed', async () => {
  withTheLink()
  withPieces()
  render(<Page />)

  await clickLink('Drum kit')

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/piezas/3`)
})

it('links to adding a piece at the end of the lists', async () => {
  withTheLink()
  withPieces()
  render(<Page />)

  const add = await screen.findByRole('link', { name: 'Añadir una pieza' })
  expect(add).toHaveAttribute('href', `/hojas/${linkMock}/piezas/nueva`)
})

it('does not offer adding a piece to whoever cannot', async () => {
  withTheLink()
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Venue A' })
  const add = screen.queryByRole('link', { name: 'Añadir una pieza' })
  expect(add).not.toBeInTheDocument()
})

type PieceResponse = components['schemas']['PieceResponse']

function withWantedPieces(pieces: PieceResponse[]) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({ ...gigSheetWithPiecesMock, pieces }),
    ),
  )
}

const askedMock = {
  ...bassCabinetMock,
  wanted: {
    id: 7,
    state: 'open',
    deadline: '2026-12-12T12:00:00Z',
    replied: false,
    tense: false,
    deal_closed: false,
    plan_b: { provided_by: 'band', band: 1, played_with: null },
  },
} satisfies PieceResponse

it('says a piece that is asked for is wanted, until when, and still counts it as missing', async () => {
  withTheLink()
  withWantedPieces([askedMock, drumKitMock])
  render(<Page />)

  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetHasta el 12 de diciembreSe busca',
  ])
  const sentence = screen.getByText('Falta 1 pieza de 2. Queda faena.')
  expect(sentence).toBeInTheDocument()
})

it('puts tension on a wanted only when its deadline is near', async () => {
  withTheLink()
  withWantedPieces([
    askedMock,
    {
      ...microphoneStandMock,
      wanted: { ...askedMock.wanted, id: 8, tense: true },
    },
  ])
  render(<Page />)

  await screen.findByRole('list', { name: 'Sin cubrir' })
  const [far, near] = screen.getAllByText('Se busca')
  expect(far?.parentElement).toHaveAttribute('data-level', 'none')
  expect(near?.parentElement).toHaveAttribute('data-level', 'pending')
})

it.each([
  {
    planB: { provided_by: 'band', band: 1, played_with: null },
    said: 'Entra el plan B: Band A pone la pieza.',
  },
  {
    planB: { provided_by: 'venue', band: null, played_with: null },
    said: 'Entra el plan B: la sala pone la pieza.',
  },
  {
    planB: {
      provided_by: null,
      band: null,
      played_with: 'el combo de la sala',
    },
    said: 'Entra el plan B: se toca con el combo de la sala.',
  },
] as const)(
  'says the plan B enters when the deadline passed with no deal: $said',
  async ({ planB, said }) => {
    withTheLink()
    withWantedPieces([
      {
        ...askedMock,
        wanted: { ...askedMock.wanted, state: 'expired', plan_b: planB },
      },
    ])
    render(<Page />)

    const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
    const [row] = within(uncovered).getAllByRole('listitem')
    expect(row).toHaveTextContent(said)
    expect(row).toHaveTextContent('Nadie respondió')
    const wantedWord = within(uncovered).queryByText('Se busca')
    expect(wantedWord).not.toBeInTheDocument()
  },
)

it('does not speak of a wanted that was closed', async () => {
  withTheLink()
  withWantedPieces([
    { ...askedMock, wanted: { ...askedMock.wanted, state: 'closed' } },
  ])
  render(<Page />)

  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetNadie la pone todavíaSin cubrir',
  ])
})

it('keeps saying uncovered for a wanted that ran out with replies', async () => {
  withTheLink()
  withWantedPieces([
    {
      ...askedMock,
      wanted: { ...askedMock.wanted, state: 'expired', replied: true },
    },
  ])
  render(<Page />)

  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetEntra el plan B: Band A pone la pieza.Sin cubrir',
  ])
})

it('says a piece is covered when a band provides it, though another brings its own', async () => {
  withTheLink()
  withWantedPieces([
    {
      ...drumKitMock,
      decisions: guitarComboMock.decisions,
    },
  ])
  render(<Page />)

  const solved = await screen.findByRole('list', { name: 'Resueltas' })
  const rows = within(solved).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Drum kitLa pone Band ACubierta',
  ])
})

it('says a piece is wanted when it is asked for, though a band brings its own', async () => {
  withTheLink()
  withWantedPieces([{ ...askedMock, decisions: guitarComboMock.decisions }])
  render(<Page />)

  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetHasta el 12 de diciembreSe busca',
  ])
})

it('says a piece is covered when a band provides it, though it is asked for', async () => {
  withTheLink()
  withWantedPieces([{ ...drumKitMock, wanted: askedMock.wanted }])
  render(<Page />)

  const solved = await screen.findByRole('list', { name: 'Resueltas' })
  const rows = within(solved).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Drum kitLa pone Band ACubierta',
  ])
})

it('counts as missing a piece whose wanted ran out with no reply', async () => {
  withTheLink()
  withWantedPieces([
    {
      ...askedMock,
      wanted: { ...askedMock.wanted, state: 'expired', replied: false },
    },
    drumKitMock,
  ])
  render(<Page />)

  const sentence = await screen.findByText('Falta 1 pieza de 2. Queda faena.')
  expect(sentence).toBeInTheDocument()
})

it('says a piece is wanted while its wanted has replies', async () => {
  withTheLink()
  withWantedPieces([
    { ...askedMock, wanted: { ...askedMock.wanted, state: 'replied' } },
  ])
  render(<Page />)

  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetHasta el 12 de diciembreSe busca',
  ])
})

it('says a piece is wanted while its wanted has a reply chosen', async () => {
  withTheLink()
  withWantedPieces([
    { ...askedMock, wanted: { ...askedMock.wanted, state: 'chosen' } },
  ])
  render(<Page />)

  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetHasta el 12 de diciembreSe busca',
  ])
})

it('says a piece whose deal is closed is covered, among the solved', async () => {
  withTheLink()
  withWantedPieces([
    {
      ...askedMock,
      wanted: { ...askedMock.wanted, state: 'closed', deal_closed: true },
    },
  ])
  render(<Page />)

  const solved = await screen.findByRole('list', { name: 'Resueltas' })
  const rows = within(solved).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetLa trae quien la alquilaCubierta',
  ])
  const sentence = screen.getByText('Todo resuelto. Mucha mierda.')
  expect(sentence).toBeVisible()
})

it('says a piece a band provides is provided by it, though its deal is closed', async () => {
  withTheLink()
  withWantedPieces([
    {
      ...drumKitMock,
      wanted: { ...askedMock.wanted, state: 'closed', deal_closed: true },
    },
  ])
  render(<Page />)

  const solved = await screen.findByRole('list', { name: 'Resueltas' })
  const rows = within(solved).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Drum kitLa pone Band ACubierta',
  ])
})

it('says a piece is uncovered again once its deal is cancelled', async () => {
  withTheLink()
  withWantedPieces([
    {
      ...askedMock,
      wanted: { ...askedMock.wanted, state: 'closed', deal_closed: false },
    },
  ])
  render(<Page />)

  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetNadie la pone todavíaSin cubrir',
  ])
  const sentence = screen.getByText('Falta 1 pieza de 1. Queda faena.')
  expect(sentence).toBeVisible()
})
