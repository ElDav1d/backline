import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  askedPieceMock,
  gigSheetMock,
  linkMock,
  otherAskedPieceMock,
} from './mocks'

function withTheSheet(sheet: object) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
  )
}

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
})

it('opens the wanted of a piece with its name as the title', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo',
  })
  expect(title).toBeInTheDocument()
})

it('says until when it admits replies', async () => {
  render(<Page />)

  const until = await screen.findByText('Hasta el sábado 12 de diciembre.')
  expect(until).toBeInTheDocument()
})

it('says what the plan B is', async () => {
  render(<Page />)

  const planB = await screen.findByText('Plan B: Band B pone la pieza.')
  expect(planB).toBeInTheDocument()
})

it('goes back to the gig sheet', async () => {
  render(<Page />)

  const back = await screen.findByRole('link', { name: 'Venue A' })
  expect(back).toHaveAttribute('href', `/hojas/${linkMock}`)
})

it('puts the focus on the title when it opens', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
})

it('leads to confirm closing it without choosing', async () => {
  render(<Page />)

  const close = await screen.findByRole('link', {
    name: 'Cerrar el «se busca» sin elegir',
  })
  expect(close).toHaveAttribute(
    'href',
    `/hojas/${linkMock}/piezas/1/cerrar-se-busca`,
  )
})

it('leads to change the deadline or the plan B', async () => {
  render(<Page />)

  const edit = await screen.findByRole('link', {
    name: 'Cambiar la fecha límite o el plan B',
  })
  expect(edit).toHaveAttribute('href', `/hojas/${linkMock}/se-busca/7/cambiar`)
})

it('says until when its own piece is asked for when the sheet asks for more than one', async () => {
  withTheSheet({
    ...gigSheetMock,
    pieces: [otherAskedPieceMock, askedPieceMock],
  })
  render(<Page />)

  const until = await screen.findByText('Hasta el sábado 12 de diciembre.')
  expect(until).toBeInTheDocument()
})

it('says nothing of a plan B in a wanted from before it was asked', async () => {
  withTheSheet({
    ...gigSheetMock,
    pieces: [
      {
        ...askedPieceMock,
        wanted: { ...askedPieceMock.wanted, plan_b: null },
      },
    ],
  })
  render(<Page />)

  await screen.findByRole('heading', { level: 2, name: '2 respuestas' })
  const planB = screen.queryByText(/^Plan B:/)
  expect(planB).not.toBeInTheDocument()
})
