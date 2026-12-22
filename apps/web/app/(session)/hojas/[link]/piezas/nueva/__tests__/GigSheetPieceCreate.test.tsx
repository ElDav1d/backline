import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { chooseWhoProvides, clickSave, typeIn } from './helpers'
import { gigSheetMock, linkMock } from './mocks'

function onNewPiece() {
  navigation.params = { link: linkMock }
}

// The API adds the piece as `addedAs`, and it is what the page has to say who
// provides. What the page sends goes to `sent`.
function withWhatIsSentTo(sent: unknown[], addedAs = 2) {
  server.use(
    http.post(`${API_BASE}/gig-sheets/:link/pieces`, async ({ request }) => {
      sent.push({ added: await request.json() })
      return HttpResponse.json(gigSheetMock, {
        headers: {
          Location: `/gig-sheets/${linkMock}/pieces/${String(addedAs)}`,
        },
      })
    }),
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/provider`,
      async ({ params, request }) => {
        sent.push({ piece: params.piece, provider: await request.json() })
        return HttpResponse.json(gigSheetMock)
      },
    ),
  )
}

function withTheSaveFailing() {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets/:link/pieces`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

// Fails once and then falls through to the handler that notes what is sent.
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

it('adds a piece with its name and its specs, and leaves it uncovered', async () => {
  onNewPiece()
  const sent: unknown[] = []
  withWhatIsSentTo(sent)
  render(<Page />)
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await typeIn(/especificaciones/i, '2×12, a 16 Ω')

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    { added: { name: 'Guitar cabinet', specs: '2×12, a 16 Ω' } },
  ])
})

it('says who provides it when the piece is added: a band of the lineup', async () => {
  onNewPiece()
  const sent: unknown[] = []
  withWhatIsSentTo(sent)
  render(<Page />)
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await chooseWhoProvides(/^band b$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    { added: { name: 'Guitar cabinet', specs: null } },
    { piece: '2', provider: { provided_by: 'band', band: 2 } },
  ])
})

it('says who provides it when the piece is added: the venue', async () => {
  onNewPiece()
  const sent: unknown[] = []
  withWhatIsSentTo(sent)
  render(<Page />)
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await chooseWhoProvides(/^la sala$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    { added: { name: 'Guitar cabinet', specs: null } },
    { piece: '2', provider: { provided_by: 'venue', band: null } },
  ])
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
  const sent: unknown[] = []
  withWhatIsSentTo(sent)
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
  expect(sent).toEqual([
    { added: { name: 'Guitar cabinet', specs: null } },
    { piece: '2', provider: { provided_by: 'band', band: 2 } },
  ])
})

it('goes back to the sheet by its venue', async () => {
  onNewPiece()
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Venue A' })
  expect(back).toHaveAttribute('href', `/hojas/${linkMock}`)
})

it('puts who provides it on the piece that was added, not on one added meanwhile', async () => {
  onNewPiece()
  const sent: unknown[] = []
  // Somebody else added a piece meanwhile, so the API adds this one as the 3.
  withWhatIsSentTo(sent, 3)
  render(<Page />)
  await typeIn(/qué pieza es/i, 'Guitar cabinet')
  await chooseWhoProvides(/^band b$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    { added: { name: 'Guitar cabinet', specs: null } },
    { piece: '3', provider: { provided_by: 'band', band: 2 } },
  ])
})

it('starts with nobody chosen to provide it', async () => {
  onNewPiece()
  render(<Page />)

  const who = await screen.findByRole('combobox', { name: /quién la pone/i })

  expect(who).toHaveValue('')
})

it('asks for what piece it is when only blanks are written, and sends nothing', async () => {
  onNewPiece()
  const sent: unknown[] = []
  withWhatIsSentTo(sent)
  render(<Page />)
  await typeIn(/qué pieza es/i, '   ')

  await clickSave()

  const name = await screen.findByRole('textbox', { name: /qué pieza es/i })
  expect(name).toBeInvalid()
  expect(name).toHaveAccessibleDescription('Escribe qué pieza es.')
  expect(sent).toEqual([])
})
