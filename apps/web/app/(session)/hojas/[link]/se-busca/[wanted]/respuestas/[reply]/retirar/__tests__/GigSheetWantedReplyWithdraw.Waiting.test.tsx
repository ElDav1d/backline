import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'
import { chosenRepliesMock, gigSheetMock, linkMock } from './mocks'

const sheetUrl = `${API_BASE}/gig-sheets/:link`
const repliesUrl = `${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`

// Says when the sheet was answered, to look at the page once it was.
function withTheRepliesUnanswered() {
  const answered = { sheet: false }
  server.use(
    http.get(sheetUrl, () => {
      answered.sheet = true
      return HttpResponse.json(gigSheetMock)
    }),
    http.get(repliesUrl, async () => {
      await delay('infinite')
      return HttpResponse.json(chosenRepliesMock)
    }),
  )
  return answered
}

function withTheSheetUnanswered() {
  const answered = { replies: false }
  server.use(
    http.get(sheetUrl, async () => {
      await delay('infinite')
      return HttpResponse.json(gigSheetMock)
    }),
    http.get(repliesUrl, () => {
      answered.replies = true
      return HttpResponse.json(chosenRepliesMock)
    }),
  )
  return answered
}

function expectNoFailureSaid() {
  const notice = screen.queryByText(/no se ha podido cargar la hoja/i)
  expect(notice).not.toBeInTheDocument()
}

function withTheRepliesFailing() {
  server.use(
    http.get(repliesUrl, () => new HttpResponse(null, { status: 503 })),
  )
}

function withTheSheetFailing() {
  server.use(http.get(sheetUrl, () => new HttpResponse(null, { status: 503 })))
}

function withTheRepliesFailingOnce() {
  let failing = true
  server.use(
    http.get(repliesUrl, () => {
      if (!failing) return HttpResponse.json(chosenRepliesMock)
      failing = false
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

// Holds the replies back until they are made to fail.
function withTheRepliesFailingWhenTold() {
  let fail = () => {}
  const told = new Promise<void>((resolve) => {
    fail = resolve
  })
  server.use(
    http.get(repliesUrl, async () => {
      await told
      return new HttpResponse(null, { status: 503 })
    }),
  )
  return () => {
    fail()
  }
}

function expectNothingToWithdraw() {
  const sentence = screen.queryByText(/le avisaremos por correo/i)
  const withdraw = screen.queryByRole('button', { name: 'Retirar la elección' })
  expect(sentence).not.toBeInTheDocument()
  expect(withdraw).not.toBeInTheDocument()
}

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
})

it('waits for the replies without writing its sentence', async () => {
  const answered = withTheRepliesUnanswered()
  render(<Page />)
  await waitFor(() => {
    expect(answered.sheet).toBe(true)
  })

  const waiting = await screen.findByText(
    'Abriendo la hoja. La primera vez puede tardar un minuto.',
  )
  expect(waiting).toBeInTheDocument()
  expectNoFailureSaid()
  expectNothingToWithdraw()
})

it('waits for the sheet without writing its sentence', async () => {
  const answered = withTheSheetUnanswered()
  render(<Page />)
  await waitFor(() => {
    expect(answered.replies).toBe(true)
  })

  const waiting = await screen.findByText(
    'Abriendo la hoja. La primera vez puede tardar un minuto.',
  )
  expect(waiting).toBeInTheDocument()
  expectNoFailureSaid()
  expectNothingToWithdraw()
})

it('says no failure once the reply is read', async () => {
  render(<Page />)

  const said = await screen.findByText(/le avisaremos por correo/i)
  expect(said).toBeInTheDocument()
  expectNoFailureSaid()
})

it('says it could not load when the replies do not come', async () => {
  withTheRepliesFailing()
  render(<Page />)

  const notice = await screen.findByText(
    'No se ha podido cargar la hoja. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
  expectNothingToWithdraw()
})

it('says it could not load when the sheet does not come', async () => {
  withTheSheetFailing()
  render(<Page />)

  const notice = await screen.findByText(
    'No se ha podido cargar la hoja. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
  expectNothingToWithdraw()
})

it('says it could not load when the wanted has no such reply', async () => {
  navigation.params = { link: linkMock, wanted: '7', reply: '99' }
  render(<Page />)

  const notice = await screen.findByText(
    'No se ha podido cargar la hoja. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeInTheDocument()
  expectNothingToWithdraw()
})

it('tries again when asked, once the replies did not come', async () => {
  withTheRepliesFailingOnce()
  render(<Page />)
  await screen.findByRole('button', { name: 'Volver a intentarlo' })

  await clickTryAgain()

  const said = await screen.findByText(/le avisaremos por correo/i)
  expect(said).toBeInTheDocument()
})

it('says the failure in a region that was already there, empty', async () => {
  const failTheReplies = withTheRepliesFailingWhenTold()
  render(<Page />)
  await screen.findByRole('heading', {
    level: 1,
    name: '¿Retirar la elección?',
  })
  const region = screen.getByRole('alert')
  expect(region).toBeEmptyDOMElement()

  failTheReplies()

  await waitFor(() => {
    expect(region).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })
})
