import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, within } from '@/testing/render'
import { GigSheetScreen } from '../GigSheetScreen'
import { gigSheetMock, gigSheetWithPiecesMock, linkMock } from './mocks'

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
  render(<GigSheetScreen />)

  const sentence = await screen.findByText('Faltan 2 piezas de 5. Queda faena.')
  expect(sentence).toBeInTheDocument()
})

it('puts the uncovered pieces first, each one saying it has nobody', async () => {
  withTheLink()
  withPieces()
  render(<GigSheetScreen />)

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
  render(<GigSheetScreen />)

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
  render(<GigSheetScreen />)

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
  render(<GigSheetScreen />)

  const sentence = await screen.findByText('Todo resuelto. Mucha mierda.')
  const uncovered = screen.queryByRole('list', { name: 'Sin cubrir' })
  expect(sentence).toBeInTheDocument()
  expect(uncovered).not.toBeInTheDocument()
})

it('asks to add the first piece when the sheet has none', async () => {
  withTheLink()
  withoutPieces()
  render(<GigSheetScreen />)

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
  render(<GigSheetScreen />)

  const piece = await screen.findByRole('link', { name: 'Drum kit' })
  expect(piece).toHaveAttribute('href', `/hojas/${linkMock}/piezas/3`)
})

it('links to adding a piece at the end of the lists', async () => {
  withTheLink()
  withPieces()
  render(<GigSheetScreen />)

  const add = await screen.findByRole('link', { name: 'Añadir una pieza' })
  expect(add).toHaveAttribute('href', `/hojas/${linkMock}/piezas/nueva`)
})

it('does not offer adding a piece to whoever cannot', async () => {
  withTheLink()
  render(<GigSheetScreen />)

  await screen.findByRole('heading', { level: 1, name: 'Venue A' })
  const add = screen.queryByRole('link', { name: 'Añadir una pieza' })
  expect(add).not.toBeInTheDocument()
})
