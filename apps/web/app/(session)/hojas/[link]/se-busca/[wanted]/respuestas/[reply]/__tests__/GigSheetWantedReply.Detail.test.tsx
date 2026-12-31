import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { API_BASE } from '@/shared/api/api-base'
import { beforeEach, expect, it } from 'vitest'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  askedPieceMock,
  gigSheetMock,
  linkMock,
  otherAskedPieceMock,
  repliesMock,
} from './mocks'

function withMorePiecesAskedFor() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({
        ...gigSheetMock,
        pieces: [otherAskedPieceMock, askedPieceMock],
      }),
    ),
  )
}

// Kept on the device by an earlier version, which did not say which reply is
// chosen nor which said they cannot bring it.
function withRepliesKeptFromBefore() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json({
        replies: [repliesMock.replies[0]],
        actions: ['read_replies', 'close_wanted'],
      }),
    ),
  )
}

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
})

it('opens the reply with what it is as the title', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  expect(title).toBeInTheDocument()
})

it('shows what whoever replied asks for it', async () => {
  render(<Page />)

  const asks = await screen.findByText('Pide')
  const price = screen.getByText('40 €')
  expect(asks).toBeInTheDocument()
  expect(price).toBeInTheDocument()
})

it('shows the piece as whoever replied wrote it', async () => {
  render(<Page />)

  const heading = await screen.findByRole('heading', {
    level: 2,
    name: 'Su pieza',
  })
  const specs = screen.getByText('4×10, a 8 Ω. Con ruedas.')
  expect(heading).toBeInTheDocument()
  expect(specs).toBeInTheDocument()
})

it('says somebody of the lineup knows whoever replied', async () => {
  render(<Page />)

  const knows = await screen.findByText('Le conoce alguien del cartel.')
  expect(knows).toBeInTheDocument()
})

it('does not say anybody knows whoever replied when nobody does', async () => {
  navigation.params = { link: linkMock, wanted: '7', reply: '2' }
  render(<Page />)

  await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 1×15, a 4 Ω',
  })
  const knows = screen.queryByText(/le conoce/i)
  expect(knows).not.toBeInTheDocument()
})

it('does not show the email of whoever replied', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 2, name: 'Su pieza' })
  const email = screen.queryByText(/mail\.test/)
  expect(email).not.toBeInTheDocument()
})

it('goes back to the wanted', async () => {
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Pantalla de bajo' })
  expect(back).toHaveAttribute('href', `/hojas/${linkMock}/se-busca/7`)
})

it('puts the focus on the title when it opens', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
})

it('reads a reply kept on the device from before it said which is chosen', async () => {
  withRepliesKeptFromBefore()
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  expect(title).toBeInTheDocument()
})

it('names its own piece in the way back when the sheet asks for more than one', async () => {
  withMorePiecesAskedFor()
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Pantalla de bajo' })
  expect(back).toHaveAttribute('href', `/hojas/${linkMock}/se-busca/7`)
})
