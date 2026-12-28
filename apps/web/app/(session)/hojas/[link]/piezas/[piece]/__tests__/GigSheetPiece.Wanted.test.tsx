import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  chooseWhoProvides,
  clickPublishWanted,
  clickSave,
  replaceIn,
} from './helpers'
import {
  askedBassCabinetMock,
  bassCabinetMock,
  drumKitMock,
  gigSheetWithPiecesMock,
  linkMock,
} from './mocks'

type GigSheetResponse = components['schemas']['GigSheetResponse']

function onThePieceOf(piece: number) {
  navigation.params = { link: linkMock, piece: String(piece) }
}

// Notes in `sent` what the page asks of the API, and answers as the sheet is.
function withTheSheet(
  pieces: GigSheetResponse['pieces'],
  sent: unknown[] = [],
) {
  const sheet: GigSheetResponse = { ...gigSheetWithPiecesMock, pieces }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
    http.patch(
      `${API_BASE}/gig-sheets/:link/pieces/:piece`,
      async ({ request }) => {
        sent.push({ changed: await request.json() })
        return HttpResponse.json(sheet)
      },
    ),
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/provider`,
      async ({ request }) => {
        sent.push({ provider: await request.json() })
        return HttpResponse.json(sheet)
      },
    ),
  )
}

// Notes in `regenerated` the wanted whose public page the web is asked to
// generate again.
function withThePublicPageRegeneratedIn(regenerated: string[]) {
  server.use(
    http.post('/se-busca/:wanted/regenerar', ({ params }) => {
      regenerated.push(String(params.wanted))
      return new HttpResponse(null, { status: 204 })
    }),
  )
}

const publishLinkName = /publicar un «se busca»/i

it('offers to look for a piece nobody provides outside, once it is saved', async () => {
  onThePieceOf(1)
  withTheSheet([bassCabinetMock])
  render(<Page />)

  const publishLink = await screen.findByRole('link', {
    name: publishLinkName,
  })
  const line = screen.getByText('Si nadie del cartel la tiene, búscala fuera.')
  expect(line).toBeInTheDocument()
  expect(publishLink).toHaveAttribute(
    'href',
    `/hojas/${linkMock}/piezas/1/se-busca`,
  )
})

it('goes to the screen that publishes the wanted', async () => {
  onThePieceOf(1)
  withTheSheet([bassCabinetMock])
  render(<Page />)

  await clickPublishWanted()

  expect(navigation.push).toHaveBeenCalledWith(
    `/hojas/${linkMock}/piezas/1/se-busca`,
  )
})

it('does not offer to look outside for a piece that is not saved yet', async () => {
  navigation.params = { link: linkMock }
  withTheSheet([bassCabinetMock])
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Añadir una pieza' })
  const publishLink = screen.queryByRole('link', { name: publishLinkName })
  expect(publishLink).not.toBeInTheDocument()
})

it('does not offer to look outside for a piece somebody provides', async () => {
  onThePieceOf(3)
  withTheSheet([drumKitMock])
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Drum kit' })
  const publishLink = screen.queryByRole('link', { name: publishLinkName })
  expect(publishLink).not.toBeInTheDocument()
})

it('does not offer to look outside for a piece that is already asked for', async () => {
  onThePieceOf(1)
  withTheSheet([askedBassCabinetMock])
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  const publishLink = screen.queryByRole('link', { name: publishLinkName })
  expect(publishLink).not.toBeInTheDocument()
})

it('waits for the changes to be saved before it offers to look outside', async () => {
  onThePieceOf(1)
  withTheSheet([bassCabinetMock])
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  await replaceIn(/qué pieza es/i, 'Guitar cabinet')

  const publishLink = await screen.findByRole('link', {
    name: publishLinkName,
  })
  expect(publishLink).toHaveAttribute('aria-disabled', 'true')
  expect(publishLink).not.toHaveAttribute('href')
  expect(publishLink).toHaveAccessibleDescription(
    'Guarda los cambios y podrás publicar el «se busca».',
  )
})

it('does not send who provides a piece when the person did not change it', async () => {
  onThePieceOf(3)
  const sent: unknown[] = []
  withTheSheet([drumKitMock], sent)
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Drum kit' })
  await replaceIn(/qué pieza es/i, 'Drum kit with cymbals')

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    { changed: { name: 'Drum kit with cymbals', specs: null } },
  ])
})

it('lets whoever has only the link correct a piece that is asked for, without sending who provides it', async () => {
  onThePieceOf(1)
  const sent: unknown[] = []
  withTheSheet([askedBassCabinetMock], sent)
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  await replaceIn(/especificaciones/i, '4×10, a 4 Ω')

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    { changed: { name: 'Bass cabinet', specs: '4×10, a 4 Ω' } },
  ])
})

it('does not let whoever has only the link change who provides a piece that is asked for', async () => {
  onThePieceOf(1)
  withTheSheet([askedBassCabinetMock])
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })

  const whoField = await screen.findByRole('combobox', {
    name: /quién la pone/i,
  })
  expect(whoField).toBeDisabled()
})

it('lets whoever organizes change who provides a piece that is asked for', async () => {
  onThePieceOf(1)
  withTheSheet([{ ...askedBassCabinetMock, actions: ['set_who_provides'] }])
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })

  const whoField = await screen.findByRole('combobox', {
    name: /quién la pone/i,
  })
  expect(whoField).toBeEnabled()
})

it('asks to confirm before covering a piece that is asked for, and sends nothing about who provides it yet', async () => {
  onThePieceOf(1)
  const sent: unknown[] = []
  withTheSheet(
    [{ ...askedBassCabinetMock, actions: ['set_who_provides'] }],
    sent,
  )
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  await chooseWhoProvides(/^band a$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      `/hojas/${linkMock}/piezas/1/cerrar-se-busca?quien=band%3A1`,
    )
  })
  expect(sent).toEqual([
    { changed: { name: 'Bass cabinet', specs: '4×10, a 8 Ω' } },
  ])
})

it('covers a piece that is not asked for without asking to confirm', async () => {
  onThePieceOf(1)
  const sent: unknown[] = []
  withTheSheet([bassCabinetMock], sent)
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  await chooseWhoProvides(/^la sala$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toContainEqual({
    provider: { provided_by: 'venue', band: null },
  })
})

it('has the public page of the wanted generated again once the specs of its piece change', async () => {
  onThePieceOf(1)
  withTheSheet([askedBassCabinetMock])
  const regenerated: string[] = []
  withThePublicPageRegeneratedIn(regenerated)
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  await replaceIn(/especificaciones/i, '4×10, a 4 Ω')

  await clickSave()

  await waitFor(() => {
    expect(regenerated).toEqual(['7'])
  })
})

// A piece whose deal is closed: whoever rents it brings it.
const rentedBassCabinetMock = {
  ...bassCabinetMock,
  wanted: {
    ...askedBassCabinetMock.wanted,
    state: 'closed' as const,
    deal_closed: true,
  },
} satisfies GigSheetResponse['pieces'][number]

const rentedBassCabinetFor = (
  actions: GigSheetResponse['actions'],
): GigSheetResponse => ({
  ...gigSheetWithPiecesMock,
  actions,
  pieces: [rentedBassCabinetMock],
})

function withTheSheetOf(sheet: GigSheetResponse) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
  )
}

it('says whoever organizes that whoever rents a piece with a closed deal brings it, and does not offer to look outside', async () => {
  onThePieceOf(1)
  withTheSheetOf(
    rentedBassCabinetFor(['read_gig_sheet', 'edit_gig_sheet', 'edit_piece']),
  )
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  const who = screen.getByRole('combobox', { name: /quién la pone/i })
  expect(who).toHaveDisplayValue('La trae quien la alquila')
  const publishLink = screen.queryByRole('link', { name: publishLinkName })
  expect(publishLink).not.toBeInTheDocument()
  const line = screen.queryByText(
    'Si nadie del cartel la tiene, búscala fuera.',
  )
  expect(line).not.toBeInTheDocument()
})

it('says whoever has only the link that whoever rents a piece with a closed deal brings it', async () => {
  onThePieceOf(1)
  withTheSheetOf(rentedBassCabinetFor(['read_gig_sheet', 'edit_piece']))
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: 'Bass cabinet' })
  const who = screen.getByRole('combobox', { name: /quién la pone/i })
  expect(who).toHaveDisplayValue('La trae quien la alquila')
  const publishLink = screen.queryByRole('link', { name: publishLinkName })
  expect(publishLink).not.toBeInTheDocument()
})

it('offers to look for a piece outside again once its deal is cancelled', async () => {
  onThePieceOf(1)
  withTheSheetOf({
    ...gigSheetWithPiecesMock,
    pieces: [
      {
        ...bassCabinetMock,
        wanted: {
          ...askedBassCabinetMock.wanted,
          state: 'closed' as const,
          plan_b_enters: true,
        },
      },
    ],
  })
  render(<Page />)

  const publishLink = await screen.findByRole('link', {
    name: publishLinkName,
  })
  expect(publishLink).toHaveAttribute(
    'href',
    `/hojas/${linkMock}/piezas/1/se-busca`,
  )
})

it('offers to look for a piece outside again when its wanted was closed with no deal', async () => {
  onThePieceOf(1)
  withTheSheetOf({
    ...gigSheetWithPiecesMock,
    pieces: [
      {
        ...bassCabinetMock,
        wanted: {
          ...askedBassCabinetMock.wanted,
          state: 'closed' as const,
          deal_closed: false,
        },
      },
    ],
  })
  render(<Page />)

  const publishLink = await screen.findByRole('link', {
    name: publishLinkName,
  })
  expect(publishLink).toHaveAttribute(
    'href',
    `/hojas/${linkMock}/piezas/1/se-busca`,
  )
  const who = screen.getByRole('combobox', { name: /quién la pone/i })
  expect(who).toHaveDisplayValue('Nadie todavía')
})
