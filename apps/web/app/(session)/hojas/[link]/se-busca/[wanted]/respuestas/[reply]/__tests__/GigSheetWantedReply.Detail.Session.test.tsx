import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'
import {
  choosableRepliesMock,
  contactSheetMock,
  gigSheetMock,
  linkMock,
  repliesMock,
  sessionMock,
} from './mocks'

const sessionUrl = `${API_BASE}/session`

function withTheSessionUnanswered() {
  server.use(
    http.get(sessionUrl, async () => {
      await delay('infinite')
      return HttpResponse.json(sessionMock)
    }),
  )
}

function withTheSessionFailing() {
  server.use(
    http.get(sessionUrl, () => new HttpResponse(null, { status: 503 })),
  )
}

function withTheSessionFailingOnce() {
  let failing = true
  server.use(
    http.get(sessionUrl, () => {
      if (!failing) return HttpResponse.json(sessionMock)
      failing = false
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

function withAReplyThatCannotBeChosenAndNoSession() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(gigSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(repliesMock),
    ),
    http.get(sessionUrl, () => new HttpResponse(null, { status: 401 })),
  )
}

function withTheRepliesRefused() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`,
      () => new HttpResponse(null, { status: 403 }),
    ),
  )
}

// Coming back to the tab is when the replies are read again.
function comeBackToTheTab() {
  window.dispatchEvent(new Event('visibilitychange'))
}

function expectNothingToChoose() {
  const sentence = screen.queryByText(/con tu correo/i)
  const choose = screen.queryByRole('button', { name: 'Elegir esta respuesta' })
  expect(sentence).not.toBeInTheDocument()
  expect(choose).not.toBeInTheDocument()
}

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(contactSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(choosableRepliesMock),
    ),
  )
})

it('waits for the session without writing the sentence of the address', async () => {
  withTheSessionUnanswered()
  render(<Page />)
  await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })

  const waiting = await screen.findByText(
    'Abriendo la hoja. La primera vez puede tardar un minuto.',
  )
  expect(waiting).toBeInTheDocument()
  expectNothingToChoose()
})

it('says it could not load when the session does not come', async () => {
  withTheSessionFailing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar/i)
  })
  expectNothingToChoose()
})

it('goes back to the wanted by its name while the session does not come', async () => {
  withTheSessionFailing()
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Pantalla de bajo' })
  expect(back).toHaveAttribute('href', `/hojas/${linkMock}/se-busca/7`)
})

it('writes the address once the session is read', async () => {
  render(<Page />)

  const said = await screen.findByText(
    /con tu correo organizer@mail\.test y la fecha de hoy/,
  )
  expect(said).toBeInTheDocument()
  const waiting = screen.queryByText(
    'Abriendo la hoja. La primera vez puede tardar un minuto.',
  )
  expect(waiting).not.toBeInTheDocument()
})

it('tries again when asked, once the session did not come', async () => {
  withTheSessionFailingOnce()
  render(<Page />)
  await screen.findByRole('alert')

  await clickTryAgain()

  const said = await screen.findByText(/con tu correo organizer@mail\.test/)
  expect(said).toBeInTheDocument()
})

it('reads a reply that cannot be chosen without a session', async () => {
  withAReplyThatCannotBeChosenAndNoSession()
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  expect(title).toBeInTheDocument()
  const waiting = screen.queryByText(
    'Abriendo la hoja. La primera vez puede tardar un minuto.',
  )
  const notice = screen.queryByText(/no se ha podido cargar/i)
  expectNothingToChoose()
  expect(waiting).not.toBeInTheDocument()
  expect(notice).not.toBeInTheDocument()
})

it('goes back to the piece by its name although the session did not come', async () => {
  withTheSessionFailing()
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Pantalla de bajo' })
  expect(back).toHaveAttribute('href', `/hojas/${linkMock}/se-busca/7`)
})

it('stops showing the reply once the API refuses to let it be read', async () => {
  render(<Page />)
  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  withTheRepliesRefused()

  comeBackToTheTab()

  await waitFor(() => {
    expect(title).not.toHaveTextContent('4×10')
  })
})
