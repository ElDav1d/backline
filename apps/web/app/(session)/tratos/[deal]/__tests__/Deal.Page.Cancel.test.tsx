import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import {
  afterGigMock,
  cancelledByOrganizerMock,
  cancelledMock,
  closedMock,
  gigDayMock,
  organizerCancelledByThemMock,
  organizerCancelledMock,
  organizerClosedMock,
  toReconfirmMock,
} from './mocks'

function withDeal(deal: object) {
  server.use(http.get(`${API_BASE}/deals/:deal`, () => HttpResponse.json(deal)))
}

beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
})

it.each([
  ['whoever rents the piece, once it is closed', closedMock],
  ['whoever rents the piece, while it is to be reconfirmed', toReconfirmMock],
  ['whoever rents the piece, on the day of the gig', gigDayMock],
  ['whoever organizes', organizerClosedMock],
])('lets the deal be cancelled by %s', async (_, deal) => {
  withDeal(deal)
  render(<Page />)

  const cancel = await screen.findByRole('link', { name: 'Cancelar el trato' })

  expect(cancel).toHaveAttribute('href', '/tratos/1/cancelar')
})

it.each([
  ['it is already cancelled', cancelledMock],
  ['the gig was played', afterGigMock],
])('does not let the deal be cancelled once %s', async (_, deal) => {
  withDeal(deal)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Pantalla de bajo' })

  const cancel = screen.queryByRole('link', { name: 'Cancelar el trato' })
  expect(cancel).not.toBeInTheDocument()
})

it('tells whoever rents the piece that whoever organizes cancelled, and when', async () => {
  withDeal(cancelledByOrganizerMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Ana canceló el trato el martes 15 de diciembre: ya no hace falta que lleves tu pantalla de bajo.',
  )
  expect(lead).toBeVisible()
})

it('tells whoever rents the piece that they cancelled, and when', async () => {
  withDeal(cancelledMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Cancelaste el trato el martes 15 de diciembre y Ana ya lo sabe: no hace falta que lleves tu pantalla de bajo.',
  )
  expect(lead).toBeVisible()
})

it('tells whoever organizes that whoever rents the piece cancelled, with the plan B', async () => {
  withDeal(organizerCancelledMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Juan canceló el trato el martes 15 de diciembre: ya no trae su pantalla de bajo a La sala el sábado 19. Entra el plan B: Band A pone la pieza.',
  )
  expect(lead).toBeVisible()
})

it('tells whoever organizes that they cancelled, with the plan B', async () => {
  withDeal(organizerCancelledByThemMock)
  render(<Page />)

  const lead = await screen.findByText(
    'Cancelaste el trato el martes 15 de diciembre y Juan ya lo sabe: ya no trae su pantalla de bajo a La sala el sábado 19. Entra el plan B: Band A pone la pieza.',
  )
  expect(lead).toBeVisible()
})

it('tells whoever organizes what to do once they cancelled, and lets them publish another', async () => {
  withDeal(organizerCancelledByThemMock)
  render(<Page />)

  const steps = await screen.findByText(
    'La hoja y las listas de carga ya lo dicen. Avisa a las bandas del cartel. Si te da tiempo, puedes publicar otro «se busca».',
  )
  expect(steps).toBeVisible()
  const publish = screen.getByRole('link', { name: 'Publicar otro «se busca»' })
  expect(publish).toHaveAttribute(
    'href',
    '/hojas/sheet-link-a/piezas/7/se-busca',
  )
})
