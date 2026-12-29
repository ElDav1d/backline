import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickBackToThePiece, clickClose, clickWhileClosing } from './helpers'
import { coveredSheetMock, linkMock, repliesMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, piece: '1' }
  navigation.searchParams = new URLSearchParams({ quien: 'band:2' })
})

function withReplies(count: number) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(repliesMock(count)),
    ),
  )
}

// Notes in `sent` who the page says provides the piece.
function withWhoProvidesSentTo(sent: unknown[]) {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/provider`,
      async ({ params, request }) => {
        sent.push({ piece: params.piece, provider: await request.json() })
        return HttpResponse.json(coveredSheetMock)
      },
    ),
  )
}

function withCloseFailing() {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/provider`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withClosePending() {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/provider`,
      async () => {
        await delay('infinite')
        return HttpResponse.json(coveredSheetMock)
      },
    ),
  )
}

// Notes in `regenerated` the wanted whose public page the web is asked to
// generate again, and the city whose board changes with it.
function withThePublicPageRegeneratedIn(regenerated: string[]) {
  server.use(
    http.post('/se-busca/:wanted/regenerar', ({ params, request }) => {
      const city = new URL(request.url).searchParams.get('ciudad')
      regenerated.push(`${String(params.wanted)} ${String(city)}`)
      return new HttpResponse(null, { status: 204 })
    }),
  )
}

function withTheSheetFailing() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

const title = /¿dar la pieza por cubierta y cerrar el «se busca»\?/i
const closeButtonName = /cerrar el «se busca»/i

it('says who provides the piece, whom closing tells, and that it cannot be undone', async () => {
  render(<Page />)

  const heading = await screen.findByRole('heading', { level: 1, name: title })
  const closeButton = await screen.findByRole('button', {
    name: closeButtonName,
  })
  const consequence = screen.getByText(
    /la pone band b\. las 2 personas que respondieron recibirán un correo que dice que ya no se busca\./i,
  )
  const warning = screen.getByText('No se puede deshacer.')
  expect(heading).toBeInTheDocument()
  expect(closeButton).toBeInTheDocument()
  expect(consequence).toBeInTheDocument()
  expect(warning).toBeInTheDocument()
})

it('says it is the venue that provides the piece', async () => {
  navigation.searchParams = new URLSearchParams({ quien: 'venue' })
  render(<Page />)

  await screen.findByRole('button', { name: closeButtonName })
  const consequence = screen.getByText(/^la pone la sala\./i)
  expect(consequence).toBeInTheDocument()
})

it('speaks of one person when only one replied', async () => {
  withReplies(1)
  render(<Page />)

  await screen.findByRole('button', { name: closeButtonName })
  const consequence = screen.getByText(
    /la persona que respondió recibirá un correo que dice que ya no se busca\./i,
  )
  expect(consequence).toBeInTheDocument()
})

it('leaves out whom closing tells when nobody replied', async () => {
  withReplies(0)
  render(<Page />)

  await screen.findByRole('button', { name: closeButtonName })
  const consequence = screen.getByText('La pone Band B.')
  const mailSaid = screen.queryByText(/recibirá un correo/i)
  expect(consequence).toBeInTheDocument()
  expect(mailSaid).not.toBeInTheDocument()
})

it('closes the wanted by saying who provides the piece, and goes back to the sheet', async () => {
  const sent: unknown[] = []
  withWhoProvidesSentTo(sent)
  render(<Page />)

  await clickClose()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    { piece: '1', provider: { provided_by: 'band', band: 2 } },
  ])
})

it('keeps the wanted open and says it could not close it when the API fails', async () => {
  withCloseFailing()
  render(<Page />)

  await clickClose()

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cerrar el «se busca»/i)
  })
  expect(notice.parentElement).toHaveFocus()
  expect(navigation.push).not.toHaveBeenCalled()
})

it('says it is closing, and does not let it be pressed again', async () => {
  withClosePending()
  render(<Page />)
  await clickClose()

  const closingButton = await screen.findByRole('button', {
    name: /cerrando…/i,
  })
  expect(closingButton).toHaveAttribute('aria-disabled', 'true')
  await clickWhileClosing(closingButton)
  const stillClosingButton = screen.getByRole('button', { name: /cerrando…/i })
  expect(stillClosingButton).toHaveAttribute('aria-disabled', 'true')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('goes back to the piece without closing anything', async () => {
  render(<Page />)

  await clickBackToThePiece()

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/piezas/1`)
})

it('says it could not open the sheet when it does not arrive, and offers nothing to close', async () => {
  withTheSheetFailing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const closeButton = screen.queryByRole('button', { name: closeButtonName })
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })
  expect(closeButton).not.toBeInTheDocument()
})

it('has the public page of the wanted generated again once it is closed', async () => {
  const regenerated: string[] = []
  withThePublicPageRegeneratedIn(regenerated)
  render(<Page />)

  await clickClose()

  await waitFor(() => {
    expect(regenerated).toEqual(['7 City A'])
  })
})
