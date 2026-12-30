import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { Activity } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { act, cleanup, render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
import { clickSave, markOption } from './helpers'

const radioOf = (group: HTMLElement, name: string) =>
  within(group).getByRole('radio', { name })
import {
  bassCabinetMock,
  drumKitMock,
  gigSheetMock,
  guitarComboMock,
  linkMock,
  stageMonitorsMock,
} from './mocks'

type GigSheetResponse = components['schemas']['GigSheetResponse']

// Ana, who plays the drums in Band A, said who she is on this device.
function asAnaOfBandA() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

function withTheSaveFailing() {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/decisions/:band`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

// A sheet that keeps what is said, as the API does: the last answer counts.
function withASheetThatKeepsWhatIsSaid(pieces: GigSheetResponse['pieces']) {
  let sheet: GigSheetResponse = { ...gigSheetMock, pieces }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/decisions/:band`,
      async ({ params, request }) => {
        const body =
          (await request.json()) as components['schemas']['BandDecisionBody']
        sheet = {
          ...sheet,
          pieces: sheet.pieces.map((piece) => {
            if (String(piece.id) !== params.piece) return piece
            return {
              ...piece,
              decisions: [
                ...piece.decisions.filter(
                  ({ band }) => String(band) !== params.band,
                ),
                {
                  band: Number(params.band),
                  decision: body.decision,
                  declared_by: body.declared_by,
                  declared_role: body.declared_role,
                  declared_at: new Date().toISOString(),
                },
              ],
            }
          }),
        }
        return HttpResponse.json(sheet)
      },
    ),
  )
}

afterEach(() => {
  vi.useRealTimers()
})

const onePieceOfEach = [bassCabinetMock, drumKitMock, stageMonitorsMock]

it('asks the person to say who they are before they answer', async () => {
  navigation.params = { link: linkMock }
  render(<Page />)

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${linkMock}/quien`)
  })
})

it("shows all the pieces that are not the band's own in a single screen, with nothing marked", async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid(onePieceOfEach)
  render(<Page />)

  const bass = await screen.findByRole('group', { name: 'Bass cabinet' })
  const monitors = screen.getByRole('group', { name: 'Stage monitors' })
  const own = screen.queryByRole('group', { name: 'Drum kit' })
  expect(own).not.toBeInTheDocument()
  expect(radioOf(bass, 'Nos vale')).not.toBeChecked()
  expect(radioOf(bass, 'Traemos lo nuestro')).not.toBeChecked()
  expect(radioOf(monitors, 'Nos vale')).not.toBeChecked()
  expect(radioOf(monitors, 'Traemos lo nuestro')).not.toBeChecked()
})

it('says which band it answers for', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid(onePieceOfEach)
  render(<Page />)

  const text = await screen.findByText(
    'Respondes por Band A. Dilo pieza a pieza.',
  )
  expect(text).toBeInTheDocument()
})

it('says who puts each piece and what is known of it', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([bassCabinetMock, stageMonitorsMock])
  render(<Page />)

  const bass = await screen.findByRole('group', { name: 'Bass cabinet' })
  const monitors = screen.getByRole('group', { name: 'Stage monitors' })
  const bassDatum = within(bass).getByText('Nadie la pone todavía. 4×10, a 8 Ω')
  const monitorsDatum = within(monitors).getByText('Lo pone la sala')
  expect(bassDatum).toBeInTheDocument()
  expect(monitorsDatum).toBeInTheDocument()
})

it('writes down who said it, with the name and the role they declared', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid(onePieceOfEach)
  render(<Page />)
  await markOption(/bass cabinet/i, /^nos vale$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  cleanup()
  render(<Page />)
  const saved = await screen.findAllByText('Lo dijo Ana, batería, hoy.')
  expect(saved).toHaveLength(1)
})

it('shows what was said before, with who said it and when', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([
    {
      ...bassCabinetMock,
      decisions: [
        {
          band: 1,
          decision: 'brings_own',
          declared_by: 'Luis',
          declared_role: 'bajo',
          declared_at: '2020-12-12T10:00:00Z',
        },
      ],
    },
  ])
  render(<Page />)

  const said = await screen.findByText(
    'Lo dijo Luis, bajo, el 12 de diciembre.',
  )
  const group = screen.getByRole('group', { name: 'Bass cabinet' })
  expect(said).toBeInTheDocument()
  expect(radioOf(group, 'Traemos lo nuestro')).toBeChecked()
})

it('does not show what another band said as the answer of this one', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([guitarComboMock])
  render(<Page />)

  const group = await screen.findByRole('group', { name: 'Guitar combo' })
  const said = screen.queryByText(/lo dijo/i)
  expect(radioOf(group, 'Traemos lo nuestro')).not.toBeChecked()
  expect(said).not.toBeInTheDocument()
})

it('counts the last thing that was said when the band changes its mind', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  render(<Page />)
  await markOption(/bass cabinet/i, /^nos vale$/i)
  await clickSave()
  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledTimes(1)
  })
  cleanup()
  render(<Page />)
  await markOption(/bass cabinet/i, /^traemos lo nuestro$/i)
  await clickSave()
  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledTimes(2)
  })
  cleanup()

  render(<Page />)

  const group = await screen.findByRole('group', { name: 'Bass cabinet' })
  expect(radioOf(group, 'Traemos lo nuestro')).toBeChecked()
  expect(radioOf(group, 'Nos vale')).not.toBeChecked()
})

it('says it could not save and keeps what was marked', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  withTheSaveFailing()
  render(<Page />)
  await markOption(/bass cabinet/i, /^nos vale$/i)

  await clickSave()

  const notice = await screen.findByRole('alert')
  const group = screen.getByRole('group', { name: 'Bass cabinet' })
  expect(notice).toHaveTextContent(/no se ha podido guardar/i)
  expect(notice.parentElement).toHaveFocus()
  expect(radioOf(group, 'Nos vale')).toBeChecked()
  expect(navigation.push).not.toHaveBeenCalled()
})

it('asks about a piece of the venue even when it has a band number', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([{ ...stageMonitorsMock, band: 1 }])
  render(<Page />)

  const monitors = await screen.findByRole('group', { name: 'Stage monitors' })

  expect(monitors).toBeVisible()
})

it('says the day, not "hoy", of what was said on the 21st of another month', async () => {
  asAnaOfBandA()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 21, 12, 0))
  withASheetThatKeepsWhatIsSaid([
    {
      ...bassCabinetMock,
      decisions: [
        {
          band: 1,
          decision: 'brings_own',
          declared_by: 'Luis',
          declared_role: 'bajo',
          declared_at: new Date(2026, 10, 21, 10, 0).toISOString(),
        },
      ],
    },
  ])
  render(<Page />)

  const said = await screen.findByText(
    'Lo dijo Luis, bajo, el 21 de noviembre.',
  )

  expect(said).toBeInTheDocument()
})

it('says the day, not "hoy", of what was said on the 21st of December a year before', async () => {
  asAnaOfBandA()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 21, 12, 0))
  withASheetThatKeepsWhatIsSaid([
    {
      ...bassCabinetMock,
      decisions: [
        {
          band: 1,
          decision: 'brings_own',
          declared_by: 'Luis',
          declared_role: 'bajo',
          declared_at: new Date(2025, 11, 21, 10, 0).toISOString(),
        },
      ],
    },
  ])
  render(<Page />)

  const said = await screen.findByText(
    'Lo dijo Luis, bajo, el 21 de diciembre.',
  )

  expect(said).toBeInTheDocument()
})

// Notes what is sent to say a piece, in front of whatever else answers.
function withWhatIsSentTo(sent: unknown[]) {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/pieces/:piece/decisions/:band`,
      async ({ params, request }) => {
        const body =
          (await request.json()) as components['schemas']['BandDecisionBody']
        sent.push({ piece: params.piece, choice: body.decision })
        return HttpResponse.json(gigSheetMock)
      },
    ),
  )
}

const saidAcceptsMock = {
  ...bassCabinetMock,
  decisions: [
    {
      band: 1,
      decision: 'accepts_shared',
      declared_by: 'Luis',
      declared_role: 'bajo',
      declared_at: '2020-12-12T10:00:00Z',
    },
  ],
} satisfies GigSheetResponse['pieces'][number]

it('sends only the answers that are not what the sheet already says', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([saidAcceptsMock, stageMonitorsMock])
  const sent: unknown[] = []
  withWhatIsSentTo(sent)
  render(<Page />)
  await markOption(/stage monitors/i, /^traemos lo nuestro$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([{ piece: '4', choice: 'brings_own' }])
})

it('sends nothing for an answer that went back to what the sheet already says', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([saidAcceptsMock])
  const sent: unknown[] = []
  withWhatIsSentTo(sent)
  render(<Page />)
  await markOption(/bass cabinet/i, /^traemos lo nuestro$/i)
  await markOption(/bass cabinet/i, /^nos vale$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([])
})

it('sends a changed mind', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([saidAcceptsMock])
  const sent: unknown[] = []
  withWhatIsSentTo(sent)
  render(<Page />)
  await markOption(/bass cabinet/i, /^traemos lo nuestro$/i)

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([{ piece: '1', choice: 'brings_own' }])
})

it('sends nothing for a piece that has no answer', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([bassCabinetMock])
  const sent: unknown[] = []
  withWhatIsSentTo(sent)
  render(<Page />)
  await screen.findByRole('group', { name: 'Bass cabinet' })

  await clickSave()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([])
})

it('says the day, not "hoy", of what was said late the evening before', async () => {
  asAnaOfBandA()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 18, 9, 0))
  withASheetThatKeepsWhatIsSaid([
    {
      ...bassCabinetMock,
      decisions: [
        {
          band: 1,
          decision: 'brings_own',
          declared_by: 'Luis',
          declared_role: 'bajo',
          declared_at: new Date(2026, 11, 17, 23, 0).toISOString(),
        },
      ],
    },
  ])
  render(<Page />)

  const said = await screen.findByText(
    'Lo dijo Luis, bajo, el 17 de diciembre.',
  )

  expect(said).toBeInTheDocument()
})

it('says who said it without a role when none was declared', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([
    {
      ...bassCabinetMock,
      decisions: [
        {
          band: 1,
          decision: 'brings_own',
          declared_by: 'Luis',
          declared_role: null,
          declared_at: '2020-12-12T10:00:00Z',
        },
      ],
    },
  ])
  render(<Page />)

  const said = await screen.findByText('Lo dijo Luis, el 12 de diciembre.')

  expect(said).toBeInTheDocument()
})

it('asks about a piece another band provides', async () => {
  asAnaOfBandA()
  withASheetThatKeepsWhatIsSaid([{ ...drumKitMock, band: 2 }])
  render(<Page />)

  const drums = await screen.findByRole('group', { name: 'Drum kit' })

  expect(drums).toBeVisible()
})

it('says "hoy" of what was said at another hour of the same day', async () => {
  asAnaOfBandA()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 18, 23, 0))
  withASheetThatKeepsWhatIsSaid([
    {
      ...bassCabinetMock,
      decisions: [
        {
          band: 1,
          decision: 'brings_own',
          declared_by: 'Luis',
          declared_role: 'bajo',
          declared_at: new Date(2026, 11, 18, 9, 0).toISOString(),
        },
      ],
    },
  ])
  render(<Page />)

  const said = await screen.findByText('Lo dijo Luis, bajo, hoy.')

  expect(said).toBeInTheDocument()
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

  const save = await screen.findByRole('button', { name: 'Guardar' })
  expect(save).toBeInTheDocument()
  expect(navigation.replace).not.toHaveBeenCalled()
})

// What Ana marked would be sent in her name by whoever just identified
// themselves.
it('asks who is there again when somebody identifies in another tab', async () => {
  asAnaOfBandA()
  render(<Page />)
  const save = await screen.findByRole('button', { name: 'Guardar' })
  localStorage.removeItem(`declared-identity:${linkMock}`)
  localStorage.setItem('identified-at', '1798628400000')

  act(() => {
    window.dispatchEvent(new StorageEvent('storage'))
  })

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${linkMock}/quien`)
  })
  expect(save).not.toBeInTheDocument()
})
