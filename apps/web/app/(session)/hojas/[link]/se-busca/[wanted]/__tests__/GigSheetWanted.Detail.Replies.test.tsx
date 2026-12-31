import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, within } from '@/testing/render'
import Page from '../page'
import { linkMock, noRepliesMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
})

function withOneReply() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json({
        replies: [
          { id: 1, piece: 'Una', specs: null, price: '40.00', vouched: false },
        ],
        actions: ['read_replies', 'close_wanted'],
      }),
    ),
  )
}

function withAReplyFromBeforeThePrice() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json({
        ...noRepliesMock,
        replies: [
          { id: 1, piece: null, specs: null, price: null, vouched: false },
        ],
      }),
    ),
  )
}

function withNoReplies() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(noRepliesMock),
    ),
  )
}

it('says how many replies there are', async () => {
  render(<Page />)

  const heading = await screen.findByRole('heading', {
    level: 2,
    name: '2 respuestas',
  })
  expect(heading).toBeInTheDocument()
})

it('shows the price of a reply, and that somebody of the lineup knows who replied', async () => {
  render(<Page />)

  const list = await screen.findByRole('list', { name: '2 respuestas' })
  const first = within(list).getAllByRole('listitem')[0]
  expect(first).toHaveTextContent('40 €. Le conoce alguien del cartel')
})

it('shows only the price of a reply nobody of the lineup knows', async () => {
  render(<Page />)

  const list = await screen.findByRole('list', { name: '2 respuestas' })
  const second = within(list).getAllByRole('listitem')[1]
  expect(second).toHaveTextContent('30,50 €')
  expect(second).not.toHaveTextContent('Le conoce')
})

it('does not show the email of whoever replied', async () => {
  render(<Page />)

  await screen.findByRole('list', { name: '2 respuestas' })
  const email = screen.queryByText(/mail\.test/)
  expect(email).not.toBeInTheDocument()
})

it('leads from each reply to the reply', async () => {
  render(<Page />)

  const reply = await screen.findByRole('link', {
    name: 'Pantalla de bajo 1×15, a 4 Ω',
  })
  expect(reply).toHaveAttribute(
    'href',
    `/hojas/${linkMock}/se-busca/7/respuestas/2`,
  )
})

it('says one reply in the singular', async () => {
  withOneReply()
  render(<Page />)

  const heading = await screen.findByRole('heading', {
    level: 2,
    name: '1 respuesta',
  })
  expect(heading).toBeInTheDocument()
})

it('says nobody has replied yet when nobody has', async () => {
  withNoReplies()
  render(<Page />)

  const notice = await screen.findByText('Todavía no ha respondido nadie.')
  expect(notice).toBeInTheDocument()
})

it('does not count the replies while there are none', async () => {
  withNoReplies()
  render(<Page />)

  const heading = await screen.findByRole('heading', {
    level: 2,
    name: 'Respuestas',
  })
  expect(heading).toBeInTheDocument()
})

it('shows only the name of a reply from before the price was asked', async () => {
  withAReplyFromBeforeThePrice()
  render(<Page />)

  const list = await screen.findByRole('list', { name: '1 respuesta' })
  const reply = within(list).getByRole('listitem')
  expect(reply).toHaveTextContent(/^Pantalla de bajo$/)
})
