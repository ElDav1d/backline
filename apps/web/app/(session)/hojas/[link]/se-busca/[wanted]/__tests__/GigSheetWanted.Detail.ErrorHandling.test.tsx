import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'
import { closedSheetMock, linkMock, noRepliesMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
})

function withTheRepliesFailingOnce() {
  let failing = true
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () => {
      if (!failing) return HttpResponse.json(noRepliesMock)
      failing = false
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

function withTheWantedClosed() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(closedSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json({ replies: [], actions: ['read_replies'] }),
    ),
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

it('says it could not load, and tries again when asked', async () => {
  withTheRepliesFailingOnce()
  render(<Page />)
  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar el «se busca»/i)
  })

  await clickTryAgain()

  const heading = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo',
  })
  expect(heading).toBeInTheDocument()
})

it('says it could not load when the sheet does not come', async () => {
  withTheSheetFailing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar el «se busca»/i)
  })
})

it('says it could not be closed when it comes back from closing it', async () => {
  navigation.searchParams = new URLSearchParams({ cierre: 'fallido' })
  render(<Page />)

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(
      'No se ha podido cerrar. Sigue abierto: vuelve a intentarlo.',
    )
  })
})

it('does not show a wanted that was closed as if it were open', async () => {
  withTheWantedClosed()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar el «se busca»/i)
  })
  const share = screen.queryByRole('button', { name: 'Compartir el enlace' })
  expect(share).not.toBeInTheDocument()
})

it('takes the closing failure out of the address once it is said, without a new entry in the history', async () => {
  navigation.searchParams = new URLSearchParams({ cierre: 'fallido' })
  render(<Page />)

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cerrar/i)
  })
  expect(navigation.replace).toHaveBeenCalledWith(
    `/hojas/${linkMock}/se-busca/7`,
  )
  expect(navigation.push).not.toHaveBeenCalled()
})
