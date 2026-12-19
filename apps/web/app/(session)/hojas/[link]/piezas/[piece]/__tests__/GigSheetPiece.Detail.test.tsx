import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { cleanup, render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
// What was saved, the person sees it on the sheet.
import GigSheetPage from '../../../page'
import { chooseWhoProvides, clickSave, replaceIn } from './helpers'
import {
  bassCabinetMock,
  drumKitMock,
  gigSheetWithPiecesMock,
  linkMock,
} from './mocks'

type GigSheetResponse = components['schemas']['GigSheetResponse']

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

it('says who provides a piece the sheet already has', async () => {
  onThePieceOf(1)
  withASheetThatKeepsWhatIsSaid([bassCabinetMock, drumKitMock])
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  await chooseWhoProvides(/^band a$/i)

  await clickSave()

  await theSheetAfterwards()
  const solved = await screen.findByRole('list', { name: 'Resueltas' })
  const rows = within(solved).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toContain(
    'Bass cabinetLa pone Band ACubierta',
  )
})

it('shows the name and the specs of a piece the sheet already has, to change', async () => {
  onThePieceOf(1)
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  const name = screen.getByRole('textbox', { name: /qué pieza es/i })
  const specs = screen.getByRole('textbox', { name: /especificaciones/i })
  expect(name).toHaveValue('Bass cabinet')
  expect(specs).toHaveValue('4×10, a 8 Ω')
})

it('changes the name and the specs of a piece the sheet already has', async () => {
  onThePieceOf(1)
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  await replaceIn(/qué pieza es/i, 'Guitar cabinet')
  await replaceIn(/especificaciones/i, '2×12, a 16 Ω')

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  cleanup()
  onThePieceOf(1)
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Guitar cabinet' })
  const specs = screen.getByRole('textbox', { name: /especificaciones/i })
  expect(specs).toHaveValue('2×12, a 16 Ω')
})

it('asks for what piece it is when the name of an existing piece is emptied', async () => {
  onThePieceOf(1)
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  await replaceIn(/qué pieza es/i, '')

  await clickSave()

  const name = await screen.findByRole('textbox', { name: /qué pieza es/i })
  expect(name).toBeInvalid()
  expect(name).toHaveFocus()
  expect(navigation.push).not.toHaveBeenCalled()
})

it('leaves a piece uncovered again when nobody is chosen', async () => {
  onThePieceOf(3)
  withASheetThatKeepsWhatIsSaid([bassCabinetMock, drumKitMock])
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Drum kit' })
  await chooseWhoProvides(/^nadie todavía$/i)

  await clickSave()

  await theSheetAfterwards()
  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toContain(
    'Drum kitNadie la pone todavíaSin cubrir',
  )
})

it('offers nobody on a piece somebody already provides', async () => {
  onThePieceOf(3)
  withASheetThatKeepsWhatIsSaid([bassCabinetMock, drumKitMock])
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Drum kit' })

  const options = screen.getAllByRole('option')
  expect(options.map((option) => option.textContent)).toEqual([
    'Nadie todavía',
    'Band A',
    'Band B',
    'La sala',
  ])
})

it('goes back to the sheet when a piece nobody provides is saved as it was', async () => {
  onThePieceOf(1)
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  const alert = screen.getByRole('alert')
  expect(alert).toBeEmptyDOMElement()
})

function withTheSheetFailing() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

it('says it could not open a piece when the sheet does not arrive, and offers nothing to save', async () => {
  onThePieceOf(1)
  withTheSheetFailing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })
  const save = screen.queryByRole('button', { name: 'Guardar' })
  expect(save).not.toBeInTheDocument()
})
