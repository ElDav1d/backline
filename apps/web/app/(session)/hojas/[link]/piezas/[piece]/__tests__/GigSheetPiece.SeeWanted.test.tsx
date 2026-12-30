import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { askedBassCabinetMock, gigSheetMock, linkMock } from './mocks'

type GigSheetResponse = components['schemas']['GigSheetResponse']
type PieceWantedResponse = components['schemas']['PieceWantedResponse']

const seeWantedName = 'Ver el «se busca»'

// The sheet as whoever organizes reads it, or as whoever has only the link.
function withTheSheet(
  wanted: PieceWantedResponse,
  actions: GigSheetResponse['actions'],
) {
  const sheet: GigSheetResponse = {
    ...gigSheetMock,
    actions,
    pieces: [{ ...askedBassCabinetMock, wanted }],
  }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
  )
}

const organizer: GigSheetResponse['actions'] = [
  'read_gig_sheet',
  'edit_gig_sheet',
  'edit_piece',
]
const onlyTheLink: GigSheetResponse['actions'] = [
  'read_gig_sheet',
  'edit_piece',
]

it('leads whoever organizes from the piece to its wanted', async () => {
  navigation.params = { link: linkMock, piece: '1' }
  withTheSheet(askedBassCabinetMock.wanted, organizer)
  render(<Page />)

  const seeWanted = await screen.findByRole('link', { name: seeWantedName })
  expect(seeWanted).toHaveAttribute('href', `/hojas/${linkMock}/se-busca/7`)
})

it('leads to the wanted once its deadline passed too', async () => {
  navigation.params = { link: linkMock, piece: '1' }
  withTheSheet(
    { ...askedBassCabinetMock.wanted, state: 'expired', plan_b_enters: true },
    organizer,
  )
  render(<Page />)

  const seeWanted = await screen.findByRole('link', { name: seeWantedName })
  expect(seeWanted).toHaveAttribute('href', `/hojas/${linkMock}/se-busca/7`)
})

it('does not lead to the wanted whoever has only the link of the sheet', async () => {
  navigation.params = { link: linkMock, piece: '1' }
  withTheSheet(askedBassCabinetMock.wanted, onlyTheLink)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  const seeWanted = screen.queryByRole('link', { name: seeWantedName })
  expect(seeWanted).not.toBeInTheDocument()
})

it('does not lead to a wanted that is closed', async () => {
  navigation.params = { link: linkMock, piece: '1' }
  withTheSheet({ ...askedBassCabinetMock.wanted, state: 'closed' }, organizer)
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  const seeWanted = screen.queryByRole('link', { name: seeWantedName })
  expect(seeWanted).not.toBeInTheDocument()
})
