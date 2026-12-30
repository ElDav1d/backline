import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickClose } from './helpers'
import { coveredSheetMock, linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, piece: '1' }
  server.use(
    http.post(
      '/se-busca/:wanted/regenerar',
      () => new HttpResponse(null, { status: 204 }),
    ),
  )
})

// Notes in `closed` the wanted the page asks the API to close.
function withTheWantedClosingIn(closed: string[]) {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/closure`,
      ({ params }) => {
        closed.push(String(params.wanted))
        return HttpResponse.json({
          id: 7,
          name: 'Bass cabinet',
          deadline: '2026-12-12T22:59:00Z',
          state: 'closed',
          actions: [],
        })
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

function withTheWantedClosed() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(coveredSheetMock),
    ),
  )
}

function withTheClosureFailing() {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/closure`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withTheClosurePending() {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/closure`,
      async () => {
        await delay('infinite')
        return new HttpResponse(null, { status: 503 })
      },
    ),
  )
}

it('asks to close the wanted without choosing, and says the piece stays uncovered', async () => {
  render(<Page />)

  const heading = await screen.findByRole('heading', {
    level: 1,
    name: '¿Cerrar el «se busca» sin elegir a nadie?',
  })
  const consequence = await screen.findByText(
    'La pieza se queda sin cubrir. Las 2 personas que respondieron recibirán un correo que dice que ya no se busca.',
  )
  const warning = screen.getByText('No se puede deshacer.')
  expect(heading).toBeInTheDocument()
  expect(consequence).toBeInTheDocument()
  expect(warning).toBeInTheDocument()
})

it('closes the wanted without choosing, and goes back to the sheet', async () => {
  const closed: string[] = []
  withTheWantedClosingIn(closed)
  render(<Page />)

  await clickClose()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(closed).toEqual(['7'])
})

it('has the public page of the wanted and the board of its city generated again', async () => {
  const regenerated: string[] = []
  withTheWantedClosingIn([])
  withThePublicPageRegeneratedIn(regenerated)
  render(<Page />)

  await clickClose()

  await waitFor(() => {
    expect(regenerated).toEqual(['7 City A'])
  })
})

it('goes back to the wanted, which says it could not be closed, when the API fails', async () => {
  withTheClosureFailing()
  render(<Page />)

  await clickClose()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      `/hojas/${linkMock}/se-busca/7?cierre=fallido`,
    )
  })
})

it('says it is closing, and does not let it be pressed again', async () => {
  withTheClosurePending()
  render(<Page />)

  await clickClose()

  const closingButton = await screen.findByRole('button', {
    name: /cerrando…/i,
  })
  expect(closingButton).toHaveAttribute('aria-disabled', 'true')
})

it('goes back to the wanted, not to the piece, when it was reached from the wanted', async () => {
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Bass cabinet' })
  expect(back).toHaveAttribute('href', `/hojas/${linkMock}/se-busca/7`)
})

it('does not offer to close a wanted that is already closed', async () => {
  withTheWantedClosed()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const closeButton = screen.queryByRole('button', {
    name: /cerrar el «se busca»/i,
  })
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar/i)
  })
  expect(closeButton).not.toBeInTheDocument()
})
