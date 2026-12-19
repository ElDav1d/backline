import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { cleanup, render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
// What was saved, the person sees it on the sheet and on the page of the piece.
import GigSheetPage from '../../../page'
import PiecePage from '../../[piece]/page'
import { chooseWhoProvides, clickSave, typeIn } from './helpers'
import { bassCabinetMock, gigSheetWithPiecesMock, linkMock } from './mocks'

type GigSheetResponse = components['schemas']['GigSheetResponse']

function onNewPiece() {
  navigation.params = { link: linkMock }
}

function onThePieceOf(piece: number) {
  navigation.params = { link: linkMock, piece: String(piece) }
}

// A sheet that keeps what is added to it and said about it, as the API does.
function withASheetThatKeepsWhatIsSaid(pieces: GigSheetResponse['pieces']) {
  let sheet: GigSheetResponse = { ...gigSheetWithPiecesMock, pieces }
  function addPieceMeanwhile(name: string) {
    sheet = {
      ...sheet,
      pieces: [
        ...sheet.pieces,
        {
          id: sheet.pieces.length + 1,
          name,
          specs: null,
          provided_by: null,
          band: null,
          decisions: [],
        },
      ],
    }
  }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
    http.post(
      `${API_BASE}/gig-sheets/:link/pieces`,
      async ({ params, request }) => {
        const body =
          (await request.json()) as components['schemas']['PieceAddition']
        sheet = {
          ...sheet,
          pieces: [
            ...sheet.pieces,
            {
              id: sheet.pieces.length + 1,
              name: body.name,
              specs: body.specs ?? null,
              provided_by: null,
              band: null,
              decisions: [],
            },
          ],
        }
        return HttpResponse.json(sheet, {
          headers: {
            Location: `/gig-sheets/${String(params.link)}/pieces/${String(sheet.pieces.length)}`,
          },
        })
      },
    ),
    http.patch(
      `${API_BASE}/gig-sheets/:link/pieces/:piece`,
      async ({ params, request }) => {
        const body =
          (await request.json()) as components['schemas']['PieceChange']
        sheet = {
          ...sheet,
          pieces: sheet.pieces.map((piece) =>
            String(piece.id) === params.piece
              ? { ...piece, name: body.name, specs: body.specs ?? null }
              : piece,
          ),
        }
        return HttpResponse.json(sheet)
      },
    ),
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/provider`,
      async ({ params, request }) => {
        const body =
          (await request.json()) as components['schemas']['ProviderChoice']
        sheet = {
          ...sheet,
          pieces: sheet.pieces.map((piece) =>
            String(piece.id) === params.piece
              ? {
                  ...piece,
                  provided_by: body.provided_by ?? null,
                  band: body.band ?? null,
                }
              : piece,
          ),
        }
        return HttpResponse.json(sheet)
      },
    ),
  )
  return addPieceMeanwhile
}

function withTheSaveFailing() {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets/:link/pieces`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

// Fails once and then falls through to the handler that keeps what is said.
function withWhoProvidesFailingOnce() {
  let failing = true
  server.use(
    http.put(`${API_BASE}/gig-sheets/:link/pieces/:piece/provider`, () => {
      if (!failing) return undefined
      failing = false
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

async function theSheetAfterwards() {
  cleanup()
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
  render(<GigSheetPage />)
  return screen.findByRole('heading', { level: 1, name: 'Venue A' })
}

it('adds a piece with its name and its specs, and leaves it uncovered', async () => {
  onNewPiece()
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await typeIn(/especificaciones/i, '2×12, a 16 Ω')

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  await theSheetAfterwards()
  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toContain(
    'Guitar cabinetNadie la pone todavíaSin cubrir',
  )
  cleanup()
  onThePieceOf(2)
  render(<PiecePage />)
  const specs = await screen.findByRole('textbox', {
    name: /especificaciones/i,
  })
  await waitFor(() => {
    expect(specs).toHaveValue('2×12, a 16 Ω')
  })
})

it('says who provides it when the piece is added: a band of the lineup', async () => {
  onNewPiece()
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await chooseWhoProvides(/^band b$/i)

  await clickSave()

  await theSheetAfterwards()
  const solved = await screen.findByRole('list', { name: 'Resueltas' })
  const rows = within(solved).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toContain(
    'Guitar cabinetLa pone Band BCubierta',
  )
})

it('says who provides it when the piece is added: the venue', async () => {
  onNewPiece()
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await chooseWhoProvides(/^la sala$/i)

  await clickSave()

  await theSheetAfterwards()
  const solved = await screen.findByRole('list', { name: 'Resueltas' })
  const rows = within(solved).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toContain(
    'Guitar cabinetLa pone la salaCubierta',
  )
})

it('offers nobody, each band of the lineup and the venue to provide it', async () => {
  onNewPiece()
  render(<Page />)

  await screen.findByRole('option', { name: 'Band A' })
  const options = screen.getAllByRole('option')
  expect(options.map((option) => option.textContent)).toEqual([
    'Nadie todavía',
    'Band A',
    'Band B',
    'La sala',
  ])
})

it('asks for what piece it is, next to the field, and sends nothing', async () => {
  onNewPiece()
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)

  await clickSave()

  const name = await screen.findByRole('textbox', { name: /qué pieza es/i })
  expect(name).toBeInvalid()
  expect(name).toHaveFocus()
  expect(name).toHaveAccessibleDescription('Escribe qué pieza es.')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('says it could not save and keeps what was written', async () => {
  onNewPiece()
  withTheSaveFailing()
  render(<Page />)
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await typeIn(/especificaciones/i, '2×12, a 16 Ω')

  await clickSave()

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido guardar la pieza/i)
  })
  const name = screen.getByRole('textbox', { name: /qué pieza es/i })
  const specs = screen.getByRole('textbox', { name: /especificaciones/i })
  expect(name).toHaveValue('Guitar cabinet')
  expect(specs).toHaveValue('2×12, a 16 Ω')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('does not add the piece twice when only who provides it failed', async () => {
  onNewPiece()
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  withWhoProvidesFailingOnce()
  render(<Page />)
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await chooseWhoProvides(/^band b$/i)
  await clickSave()
  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido guardar la pieza/i)
  })

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  await theSheetAfterwards()
  const pieces = await screen.findAllByRole('link', { name: 'Guitar cabinet' })
  expect(pieces).toHaveLength(1)
})

it('goes back to the sheet by its venue', async () => {
  onNewPiece()
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Venue A' })
  expect(back).toHaveAttribute('href', `/hojas/${linkMock}`)
})

it('puts who provides it on the piece that was added, not on one added meanwhile', async () => {
  onNewPiece()
  const addPieceMeanwhile = withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)
  await screen.findByRole('option', { name: 'Band A' })
  addPieceMeanwhile('Other piece')
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await chooseWhoProvides(/^band b$/i)

  await clickSave()

  await theSheetAfterwards()
  const solved = await screen.findByRole('list', { name: 'Resueltas' })
  const uncovered = screen.getByRole('list', { name: 'Sin cubrir' })
  const solvedRows = within(solved).getAllByRole('listitem')
  const uncoveredRows = within(uncovered).getAllByRole('listitem')
  expect(solvedRows.map((row) => row.textContent)).toContain(
    'Guitar cabinetLa pone Band BCubierta',
  )
  expect(uncoveredRows.map((row) => row.textContent)).toContain(
    'Other pieceNadie la pone todavíaSin cubrir',
  )
})
