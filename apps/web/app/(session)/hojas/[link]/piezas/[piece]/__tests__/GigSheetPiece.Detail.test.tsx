import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { cleanup, render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { chooseWhoProvides, clickSave, replaceIn } from './helpers'
import {
  bassCabinetMock,
  drumKitMock,
  gigSheetWithPiecesMock,
  linkMock,
  stageMonitorsMock,
} from './mocks'

type GigSheetResponse = components['schemas']['GigSheetResponse']

function onThePieceOf(piece: number) {
  navigation.params = { link: linkMock, piece: String(piece) }
}

// A sheet that keeps what is said about the name and the specs of its
// pieces, as the API does.
function withASheetThatKeepsWhatIsSaid(pieces: GigSheetResponse['pieces']) {
  let sheet: GigSheetResponse = { ...gigSheetWithPiecesMock, pieces }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
    http.patch(
      `${API_BASE}/gig-sheets/:link/pieces/:piece`,
      async ({ params, request }) => {
        const body =
          (await request.json()) as components['schemas']['PieceChange']
        sheet = {
          ...sheet,
          pieces: sheet.pieces.map((piece) => {
            if (String(piece.id) !== params.piece) return piece
            return { ...piece, name: body.name, specs: body.specs ?? null }
          }),
        }
        return HttpResponse.json(sheet)
      },
    ),
    http.put(`${API_BASE}/gig-sheets/:link/pieces/:piece/provider`, () =>
      HttpResponse.json(sheet),
    ),
  )
}

// Notes in `sent` who the page says provides each piece.
function withWhoProvidesSentTo(sent: unknown[]) {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/provider`,
      async ({ params, request }) => {
        sent.push({ piece: params.piece, provider: await request.json() })
        return HttpResponse.json(gigSheetWithPiecesMock)
      },
    ),
  )
}

it('says who provides a piece the sheet already has', async () => {
  onThePieceOf(1)
  withASheetThatKeepsWhatIsSaid([bassCabinetMock, drumKitMock])
  const sent: unknown[] = []
  withWhoProvidesSentTo(sent)
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  await chooseWhoProvides(/^band a$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    { piece: '1', provider: { provided_by: 'band', band: 1 } },
  ])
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
  const sent: unknown[] = []
  withWhoProvidesSentTo(sent)
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Drum kit' })
  await chooseWhoProvides(/^nadie todavía$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    { piece: '3', provider: { provided_by: null, band: null } },
  ])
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

it('shows the venue as who provides a piece the venue provides', async () => {
  onThePieceOf(4)
  withASheetThatKeepsWhatIsSaid([stageMonitorsMock])
  render(<Page />)

  const who = await screen.findByRole('combobox', { name: /quién la pone/i })

  expect(who).toHaveDisplayValue('La sala')
})

it('shows nobody as who provides a piece that nobody provides, even if it has a band', async () => {
  onThePieceOf(1)
  withASheetThatKeepsWhatIsSaid([{ ...bassCabinetMock, band: 2 }])
  render(<Page />)

  const who = await screen.findByRole('combobox', { name: /quién la pone/i })

  expect(who).toHaveDisplayValue('Nadie todavía')
})
