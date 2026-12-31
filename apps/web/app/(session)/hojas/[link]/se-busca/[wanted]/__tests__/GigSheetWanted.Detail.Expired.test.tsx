import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import {
  expiredNoRepliesMock,
  expiredRepliesMock,
  expiredSheetMock,
  expiredWithoutRepliesSheetMock,
  linkMock,
} from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
})

function withItExpiredWithReplies() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(expiredSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(expiredRepliesMock),
    ),
  )
}

// Somebody of the lineup reads it with the link of the sheet.
function withItExpiredForWhoeverMayNotPublish() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({
        ...expiredSheetMock,
        pieces: expiredSheetMock.pieces.map((piece) => ({
          ...piece,
          actions: ['set_who_provides'],
        })),
      }),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(expiredRepliesMock),
    ),
  )
}

function withItExpiredWithoutReplies() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(expiredWithoutRepliesSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(expiredNoRepliesMock),
    ),
  )
}

it('says the deadline is over and which plan B comes in', async () => {
  withItExpiredWithReplies()
  render(<Page />)

  const over = await screen.findByText(
    'El plazo acabó el sábado 12 de diciembre.',
  )
  const planB = screen.getByText('Entra el plan B: Band B pone la pieza.')
  expect(over).toBeInTheDocument()
  expect(planB).toBeInTheDocument()
})

it('says there was no deal, in a notice, when it expired with replies', async () => {
  withItExpiredWithReplies()
  render(<Page />)

  const notice = await screen.findByText('Se acabó el plazo sin trato.')
  expect(notice).toBeInTheDocument()
})

it('keeps showing the replies once it expired, and says none can be chosen', async () => {
  withItExpiredWithReplies()
  render(<Page />)

  const reply = await screen.findByRole('link', {
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  const none = screen.getByText('Ya no se puede elegir ninguna.')
  expect(reply).toHaveAttribute(
    'href',
    `/hojas/${linkMock}/se-busca/7/respuestas/1`,
  )
  expect(none).toBeInTheDocument()
})

it('does not offer to share it or to close it once it expired', async () => {
  withItExpiredWithReplies()
  render(<Page />)

  await screen.findByRole('link', { name: 'Pantalla de bajo 4×10, a 8 Ω' })
  const share = screen.queryByRole('button', { name: 'Compartir el enlace' })
  const close = screen.queryByRole('link', {
    name: 'Cerrar el «se busca» sin elegir',
  })
  expect(share).not.toBeInTheDocument()
  expect(close).not.toBeInTheDocument()
})

it('does not offer to change the deadline or the plan B once it expired', async () => {
  withItExpiredWithReplies()
  render(<Page />)

  await screen.findByRole('link', { name: 'Pantalla de bajo 4×10, a 8 Ω' })
  const edit = screen.queryByRole('link', {
    name: 'Cambiar la fecha límite o el plan B',
  })
  expect(edit).not.toBeInTheDocument()
})

it('says nobody replied when it expired without replies', async () => {
  withItExpiredWithoutReplies()
  render(<Page />)

  const label = await screen.findByText('Nadie respondió')
  expect(label).toBeInTheDocument()
})

it('offers to publish another when it expired and there may be time', async () => {
  withItExpiredWithoutReplies()
  render(<Page />)

  const publish = await screen.findByRole('link', {
    name: 'Publicar otro «se busca»',
  })
  const margin = screen.getByText(
    'Si todavía hay margen, puedes volver a buscarla.',
  )
  expect(publish).toHaveAttribute(
    'href',
    `/hojas/${linkMock}/piezas/1/se-busca`,
  )
  expect(margin).toBeInTheDocument()
})

it('does not offer to publish another to whoever may not', async () => {
  withItExpiredForWhoeverMayNotPublish()
  render(<Page />)

  await screen.findByRole('link', { name: 'Pantalla de bajo 4×10, a 8 Ω' })
  const publish = screen.queryByRole('link', {
    name: 'Publicar otro «se busca»',
  })
  expect(publish).not.toBeInTheDocument()
})
