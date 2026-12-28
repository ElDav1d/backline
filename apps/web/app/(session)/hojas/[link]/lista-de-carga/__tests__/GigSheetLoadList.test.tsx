import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { Activity } from 'react'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
import { viewBand, clickTryAgain } from './helpers'
import type { components } from '@/shared/api/schema'
import {
  bassCabinetMock,
  drumKitMock,
  gigSheetMock,
  gigSheetWithPiecesMock,
  guitarComboMock,
  linkMock,
  stageMonitorsMock,
} from './mocks'

type GigSheetPieces = components['schemas']['GigSheetResponse']['pieces']

// Ana plays in Band A and said so on this device.
function asAnaOfBandA() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

function withTheSheet(sheet: object) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
  )
}

// A sheet whose pieces the test changes while the screen is open.
function withPiecesThatChange(first: GigSheetPieces) {
  let pieces = first
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({ ...gigSheetMock, pieces }),
    ),
  )
  return (changed: GigSheetPieces) => {
    pieces = changed
  }
}

function withTheReadFailingOnce() {
  let failing = true
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => {
      if (!failing) return HttpResponse.json(gigSheetWithPiecesMock)
      failing = false
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

function names(list: HTMLElement) {
  return within(list)
    .getAllByRole('listitem')
    .map((row) => row.textContent)
}

it('shows what the band of whoever looks loads, and what it does not', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetWithPiecesMock)
  render(<Page />)

  const carry = await screen.findByRole('list', { name: 'Cargáis' })
  const dontCarry = screen.getByRole('list', { name: 'No cargáis' })
  expect(names(carry)).toEqual(['Drum kitLo ponéis para todo el cartelViaja'])
  expect(names(dontCarry)).toEqual(['Stage monitorsLo pone la salaCubierta'])
})

it('puts a piece the band brings itself among what it loads', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetWithPiecesMock)
  render(<Page />)
  await screen.findByRole('list', { name: 'Cargáis' })

  await viewBand('Band B')

  const carry = screen.getByRole('list', { name: 'Cargáis' })
  const dontCarry = screen.getByRole('list', { name: 'No cargáis' })
  expect(names(carry)).toEqual(['Guitar comboTraéis el vuestroViaja'])
  expect(names(dontCarry)).toEqual([
    'Drum kitLa pone Band ACubierta',
    'Stage monitorsLo pone la salaCubierta',
  ])
})

it('leaves out a piece that nobody provides yet', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetWithPiecesMock)
  render(<Page />)

  const carry = await screen.findByRole('list', { name: 'Cargáis' })
  const dontCarry = screen.getByRole('list', { name: 'No cargáis' })

  const inCarry = within(carry).queryByText('Bass cabinet')
  const inDontCarry = within(dontCarry).queryByText('Bass cabinet')
  expect(inCarry).not.toBeInTheDocument()
  expect(inDontCarry).not.toBeInTheDocument()
})

it('says nothing is loaded when another band or the venue provides it all', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [stageMonitorsMock],
  })
  render(<Page />)

  const dontCarry = await screen.findByRole('list', { name: 'No cargáis' })
  const sentence = screen.getByText(
    'Nada. Todo lo que usáis lo pone otra banda o la sala.',
  )
  expect(sentence).toBeVisible()
  expect(names(dontCarry)).toEqual(['Stage monitorsLo pone la salaCubierta'])
})

it('does not say that nothing is loaded while a piece nobody provides is left', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, pieces: [bassCabinetMock] })
  render(<Page />)

  await screen.findByRole('combobox', { name: 'De qué banda' })

  const nothing = screen.queryByText(/^Nada\. Todo lo que usáis/)
  expect(nothing).not.toBeInTheDocument()
})

it('says what will happen when the sheet has no pieces', async () => {
  asAnaOfBandA()
  render(<Page />)

  await screen.findByRole('combobox', { name: 'De qué banda' })

  const sentence = screen.getByText(/la hoja todavía no tiene piezas/i)

  expect(sentence).toBeVisible()
})

it('changes by itself when who provides a piece changes', async () => {
  asAnaOfBandA()
  const changePieces = withPiecesThatChange([drumKitMock])
  render(<Page />)
  const carry = await screen.findByRole('list', { name: 'Cargáis' })
  expect(names(carry)).toEqual(['Drum kitLo ponéis para todo el cartelViaja'])

  // Band B now provides the drum kit; the device comes back to the screen.
  changePieces([{ ...drumKitMock, band: 2 }])
  window.dispatchEvent(new Event('visibilitychange'))

  await waitFor(() => {
    const providedByB = screen.getByText('La pone Band B')
    expect(providedByB).toBeVisible()
  })
  const dontCarry = screen.getByRole('list', { name: 'No cargáis' })
  expect(names(dontCarry)).toEqual(['Drum kitLa pone Band BCubierta'])
})

it('asks whoever has not said who they are to say it first', async () => {
  navigation.params = { link: linkMock }
  render(<Page />)

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${linkMock}/quien`)
  })
})

it('goes back to the sheet', async () => {
  asAnaOfBandA()
  render(<Page />)

  const back = await screen.findByRole('link', { name: /venue a/i })

  expect(back).toHaveAttribute('href', `/hojas/${linkMock}`)
})

it('says it could not load the list, and tries again when asked', async () => {
  asAnaOfBandA()
  withTheReadFailingOnce()
  render(<Page />)
  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la lista/i)
  })

  await clickTryAgain()

  const carry = await screen.findByRole('list', { name: 'Cargáis' })
  expect(carry).toBeVisible()
})

it('does not take a piece of the venue for one the band provides', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, pieces: [{ ...stageMonitorsMock, band: 1 }] })
  render(<Page />)

  const dontCarry = await screen.findByRole('list', { name: 'No cargáis' })

  expect(names(dontCarry)).toEqual(['Stage monitorsLo pone la salaCubierta'])
})

it('leaves out a piece that nobody provides even when it has a band', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, pieces: [{ ...bassCabinetMock, band: 2 }] })
  render(<Page />)

  await screen.findByRole('combobox', { name: 'De qué banda' })

  const bassCabinet = screen.queryByText('Bass cabinet')
  expect(bassCabinet).not.toBeInTheDocument()
})

it('does not load a piece the band said it accepts to share', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [
      {
        ...bassCabinetMock,
        decisions: [
          {
            band: 1,
            decision: 'accepts_shared',
            declared_by: 'Ana',
            declared_role: 'batería',
            declared_at: '2026-12-12T10:00:00Z',
          },
        ],
      },
    ],
  })
  render(<Page />)

  await screen.findByRole('combobox', { name: 'De qué banda' })

  const bassCabinet = screen.queryByText('Bass cabinet')
  expect(bassCabinet).not.toBeInTheDocument()
})

it('says nothing is loaded when the only piece left is brought by another band', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [
      {
        ...bassCabinetMock,
        decisions: [
          {
            band: 2,
            decision: 'brings_own',
            declared_by: 'Declarer A',
            declared_role: 'Role A',
            declared_at: '2026-12-12T10:00:00Z',
          },
        ],
      },
    ],
  })
  render(<Page />)

  const sentence = await screen.findByText(
    'Nada. Todo lo que usáis lo pone otra banda o la sala.',
  )

  expect(sentence).toBeVisible()
})

it('does not say that nothing is loaded when another band only accepts to share the piece nobody provides', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [
      {
        ...bassCabinetMock,
        decisions: [
          {
            band: 2,
            decision: 'accepts_shared',
            declared_by: 'Declarer A',
            declared_role: 'Role A',
            declared_at: '2026-12-12T10:00:00Z',
          },
        ],
      },
    ],
  })
  render(<Page />)

  await screen.findByRole('combobox', { name: 'De qué banda' })

  const nothing = screen.queryByText(/^Nada\. Todo lo que usáis/)
  expect(nothing).not.toBeInTheDocument()
})

const closedDealWanted = {
  id: 7,
  state: 'closed',
  deadline: '2026-12-12T12:00:00Z',
  replied: true,
  tense: false,
  deal_closed: true,
  plan_b: null,
  plan_b_enters: false,
} satisfies GigSheetPieces[number]['wanted']

it('leaves out a piece whose deal is closed, though the band said it brings its own', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [
      {
        ...bassCabinetMock,
        decisions: [
          {
            band: 1,
            decision: 'brings_own',
            declared_by: 'Ana',
            declared_role: 'batería',
            declared_at: '2026-12-12T10:00:00Z',
          },
        ],
        wanted: closedDealWanted,
      },
    ],
  })
  render(<Page />)

  await screen.findByRole('combobox', { name: 'De qué banda' })

  const bassCabinet = screen.queryByText('Bass cabinet')
  expect(bassCabinet).not.toBeInTheDocument()
})

it('does not count a piece whose deal is closed as left to solve', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [{ ...bassCabinetMock, wanted: closedDealWanted }],
  })
  render(<Page />)

  const nothing = await screen.findByText(/^Nada\. Todo lo que usáis/)
  expect(nothing).toBeVisible()
})

it('keeps loading a piece the band provides, though its deal is closed', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [{ ...drumKitMock, wanted: closedDealWanted }],
  })
  render(<Page />)

  const carry = await screen.findByRole('list', { name: 'Cargáis' })
  expect(names(carry)).toEqual(['Drum kitLo ponéis para todo el cartelViaja'])
})

it('counts a piece as left to solve again once its deal is cancelled', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [
      {
        ...bassCabinetMock,
        wanted: {
          ...closedDealWanted,
          deal_closed: false,
          plan_b_enters: true,
        },
      },
    ],
  })
  render(<Page />)

  await screen.findByRole('combobox', { name: 'De qué banda' })

  const nothing = screen.queryByText(/^Nada\. Todo lo que usáis/)
  expect(nothing).not.toBeInTheDocument()
})

// The plan B of a piece nobody provides, once it enters: Band A brings it,
// unless the test says something else.
const planBWanted = {
  id: 9,
  state: 'closed',
  deadline: '2026-12-12T22:59:00Z',
  replied: true,
  tense: false,
  deal_closed: false,
  plan_b: { provided_by: 'band', band: 1, played_with: null },
  plan_b_enters: true,
} satisfies GigSheetPieces[number]['wanted']

function withThePlanB(wanted: object = {}) {
  withTheSheet({
    ...gigSheetMock,
    pieces: [{ ...bassCabinetMock, wanted: { ...planBWanted, ...wanted } }],
  })
}

it('loads a piece whose deal was cancelled when its plan B is the band', async () => {
  asAnaOfBandA()
  withThePlanB()
  render(<Page />)

  const carry = await screen.findByRole('list', { name: 'Cargáis' })

  expect(names(carry)).toEqual([
    'Bass cabinetLo ponéis para todo el cartelViaja',
  ])
})

it('loads a piece whose wanted ran out with no deal when its plan B is the band', async () => {
  asAnaOfBandA()
  withThePlanB({ state: 'expired', replied: false })
  render(<Page />)

  const carry = await screen.findByRole('list', { name: 'Cargáis' })

  expect(names(carry)).toEqual([
    'Bass cabinetLo ponéis para todo el cartelViaja',
  ])
})

it('tells the other bands which one brings the piece as its plan B', async () => {
  asAnaOfBandA()
  withThePlanB()
  render(<Page />)

  await viewBand('Band B')

  const dontCarry = await screen.findByRole('list', { name: 'No cargáis' })
  expect(names(dontCarry)).toEqual(['Bass cabinetLa pone Band ACubierta'])
  const nothing = screen.getByText(/^Nada\. Todo lo que usáis/)
  expect(nothing).toBeVisible()
})

it('does not load a piece the venue brings as its plan B', async () => {
  asAnaOfBandA()
  withThePlanB({
    plan_b: { provided_by: 'venue', band: null, played_with: null },
  })
  render(<Page />)

  const dontCarry = await screen.findByRole('list', { name: 'No cargáis' })

  expect(names(dontCarry)).toEqual(['Bass cabinetLo pone la salaCubierta'])
  const nothing = screen.getByText(/^Nada\. Todo lo que usáis/)
  expect(nothing).toBeVisible()
})

it('leaves out a piece whose plan B is to play with something else', async () => {
  asAnaOfBandA()
  withThePlanB({
    plan_b: { provided_by: null, band: null, played_with: 'un combo' },
  })
  render(<Page />)

  await screen.findByRole('combobox', { name: 'De qué banda' })

  const lists = screen.queryAllByRole('list')
  const nothing = screen.queryByText(/^Nada\. Todo lo que usáis/)
  expect(lists).toHaveLength(0)
  expect(nothing).not.toBeInTheDocument()
})

it('does not load the plan B of a piece that is still asked for', async () => {
  asAnaOfBandA()
  withThePlanB({ state: 'open', plan_b_enters: false })
  render(<Page />)

  await screen.findByRole('combobox', { name: 'De qué banda' })

  const carry = screen.queryByRole('list', { name: 'Cargáis' })
  expect(carry).not.toBeInTheDocument()
})

it('does not load the plan B of a piece another band provides now', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [{ ...drumKitMock, band: 2, wanted: planBWanted }],
  })
  render(<Page />)

  const dontCarry = await screen.findByRole('list', { name: 'No cargáis' })

  expect(names(dontCarry)).toEqual(['Drum kitLa pone Band BCubierta'])
})

it('keeps loading its own piece a band that brings it, though the plan B is another band', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [{ ...guitarComboMock, wanted: planBWanted }],
  })
  render(<Page />)

  await viewBand('Band B')

  const carry = await screen.findByRole('list', { name: 'Cargáis' })
  expect(names(carry)).toEqual(['Guitar comboTraéis el vuestroViaja'])
})

// Next.js keeps the screen it leaves, hidden, and shows it again as it was.
it('opens once whoever was sent to say who they are says it and comes back', async () => {
  navigation.params = { link: linkMock }
  const { rerender } = render(
    <Activity mode="visible">
      <Page />
    </Activity>,
  )
  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${linkMock}/quien`)
  })
  rerender(
    <Activity mode="hidden">
      <Page />
    </Activity>,
  )
  asAnaOfBandA()
  navigation.replace.mockClear()

  rerender(
    <Activity mode="visible">
      <Page />
    </Activity>,
  )

  const band = await screen.findByRole('combobox', { name: 'De qué banda' })
  expect(band).toBeInTheDocument()
  expect(navigation.replace).not.toHaveBeenCalled()
})
