import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { Activity } from 'react'
import { expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import {
  DATA_CACHE_KEY,
  DATA_VERSION,
} from '@/shared/data-cache/data-cache-key'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickTryAgain } from './helpers'
import {
  bassCabinetMock,
  gigSheetMock,
  gigSheetWithPiecesMock,
  linkMock,
} from './mocks'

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

function withAReadThatNeverEnds() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, async () => {
      await delay('infinite')
      return HttpResponse.json(gigSheetMock)
    }),
  )
}

function withoutSignal() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withTheReadFailingOnce() {
  let failing = true
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => {
      if (!failing) return HttpResponse.json(gigSheetMock)
      failing = false
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

// What the device kept of the sheet yesterday at 19:10.
function withTheSheetKeptSinceYesterday() {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  yesterday.setHours(19, 10, 0, 0)
  withTheSheetKeptSince(yesterday)
}

// What the device kept of the sheet at that moment.
function withTheSheetKeptSince(since: Date) {
  const updatedAt = since.getTime()
  localStorage.setItem(
    DATA_CACHE_KEY,
    JSON.stringify({
      timestamp: Date.now(),
      buster: DATA_VERSION,
      clientState: {
        mutations: [],
        queries: [
          {
            queryKey: ['gig-sheet', linkMock],
            queryHash: JSON.stringify(['gig-sheet', linkMock]),
            state: {
              data: gigSheetWithPiecesMock,
              dataUpdateCount: 1,
              dataUpdatedAt: updatedAt,
              error: null,
              errorUpdateCount: 0,
              errorUpdatedAt: 0,
              fetchFailureCount: 0,
              fetchFailureReason: null,
              fetchMeta: null,
              isInvalidated: false,
              status: 'success',
              fetchStatus: 'idle',
            },
          },
        ],
      },
    }),
  )
}

it('answers what to load, where to go, at what time and whom to call', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetWithPiecesMock)
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Lo que toca el sábado 19 de diciembre',
  })
  const carry = screen.getByText('Drum kit')
  const soundcheck = screen.getByText('17:00')
  const gig = screen.getByText('21:30')
  const address = screen.getByText('Calle Mayor, 12')
  const contact = screen.getByText('Contact A')
  expect(title).toBeVisible()
  expect(carry).toBeVisible()
  expect(soundcheck).toBeVisible()
  expect(gig).toBeVisible()
  expect(address).toBeVisible()
  expect(contact).toBeVisible()
})

it('leaves out of what to load what another band provides', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetWithPiecesMock)
  render(<Page />)

  const [carry] = await screen.findAllByRole('definition')

  expect(carry).toHaveTextContent(/^Drum kitVer la lista de carga$/)
})

it('calls the phone with one touch', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetMock)
  render(<Page />)

  const call = await screen.findByRole('link', { name: 'Llamar' })

  expect(call).toHaveAttribute('href', 'tel:+34600000000')
})

it('writes the number in groups', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetMock)
  render(<Page />)

  await screen.findByRole('link', { name: 'Llamar' })

  const whoToCall = screen.getByText('600 000 000')

  expect(whoToCall).toBeVisible()
})

it('writes a number of only zeros as it was written', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, contact_phone: '000 000 000' })
  render(<Page />)

  await screen.findByRole('link', { name: 'Llamar' })

  const number = screen.getByText('000 000 000')

  expect(number).toBeVisible()
})

it.each(['+34 600 11 22 33', '0034600112233'])(
  'calls the right number, and writes it in groups, when it has a prefix: %s',
  async (written) => {
    asAnaOfBandA()
    withTheSheet({ ...gigSheetMock, contact_phone: written })
    render(<Page />)

    const call = await screen.findByRole('link', { name: 'Llamar' })

    const number = screen.getByText('+34 600 112 233')
    expect(call).toHaveAttribute('href', 'tel:+34600112233')
    expect(number).toBeVisible()
  },
)

it('offers no call when the contact has no digits', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, contact_phone: 'sin móvil' })
  render(<Page />)

  await screen.findByRole('link', { name: 'Abrir en el mapa' })

  const call = screen.queryByRole('link', { name: 'Llamar' })
  expect(call).not.toBeInTheDocument()
})

it('opens the address in a map', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetMock)
  render(<Page />)

  const map = await screen.findByRole('link', { name: 'Abrir en el mapa' })

  expect(map).toHaveAttribute(
    'href',
    'https://www.google.com/maps/search/?api=1&query=Calle%20Mayor%2C%2012',
  )
})

it('leads to the load list', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetMock)
  render(<Page />)

  const loadList = await screen.findByRole('link', {
    name: 'Ver la lista de carga',
  })

  expect(loadList).toHaveAttribute('href', `/hojas/${linkMock}/lista-de-carga`)
})

it('says "Sin hora todavía" when the sheet has no times', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, soundcheck_time: null, gig_time: null })
  render(<Page />)

  await screen.findByRole('link', { name: 'Ver la lista de carga' })

  const noTimes = screen.getAllByText('Sin hora todavía')
  expect(noTimes).toHaveLength(2)
})

it('says when the data are from', async () => {
  asAnaOfBandA()
  withTheSheet(gigSheetMock)
  render(<Page />)

  await screen.findByRole('link', { name: 'Llamar' })

  const notice = screen.getByText(/^Actualizado hoy a las \d{1,2}:\d{2}\.$/)

  expect(notice).toBeVisible()
})

it('shows what the device kept, and from when, when there is no signal', async () => {
  asAnaOfBandA()
  withTheSheetKeptSinceYesterday()
  withoutSignal()
  render(<Page />)

  const notice = await screen.findByText(
    /^Sin conexión\. Esto es lo que había ayer a las 19:10; puede haber cambiado\.$/,
  )

  const carry = screen.getByText('Drum kit')
  expect(notice).toBeVisible()
  expect(carry).toBeVisible()
})

it('says that what it shows is from yesterday while it is read again', async () => {
  asAnaOfBandA()
  withTheSheetKeptSinceYesterday()
  withAReadThatNeverEnds()
  render(<Page />)

  await screen.findByRole('link', { name: 'Llamar' })

  const notice = screen.getByRole('status')
  expect(notice).toHaveTextContent(/^Actualizado ayer a las 19:10\.$/)
})

it('does not say that nothing is to be loaded while a piece nobody provides is left', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, pieces: [bassCabinetMock] })
  render(<Page />)

  await screen.findByRole('link', { name: 'Llamar' })

  const nothing = screen.queryByText(/^Nada\. Todo lo que usáis/)
  expect(nothing).not.toBeInTheDocument()
})

it('says it could not load the day, and tries again when asked', async () => {
  asAnaOfBandA()
  withTheReadFailingOnce()
  render(<Page />)
  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar el día/i)
  })

  await clickTryAgain()

  const title = await screen.findByRole('heading', { level: 1 })
  expect(title).toHaveTextContent('Lo que toca el sábado 19 de diciembre')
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

// Today is 21 December 2026, for a device that kept the sheet at 19:10 on
// another day.
function todayIs21December2026() {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 21, 12, 0))
}

it('says the day of what the device kept when it is the 21st of another month', async () => {
  asAnaOfBandA()
  todayIs21December2026()
  withTheSheetKeptSince(new Date(2026, 10, 21, 19, 10))
  withoutSignal()
  render(<Page />)

  const notice = await screen.findByText(/^Sin conexión\. Esto es lo que había/)

  expect(notice).toHaveTextContent(
    'Sin conexión. Esto es lo que había el 21 de noviembre a las 19:10; puede haber cambiado.',
  )
  vi.useRealTimers()
})

it('says the day of what the device kept when it is the 21st of December of another year', async () => {
  asAnaOfBandA()
  todayIs21December2026()
  withTheSheetKeptSince(new Date(2025, 11, 21, 19, 10))
  withoutSignal()
  render(<Page />)

  const notice = await screen.findByText(/^Sin conexión\. Esto es lo que había/)

  expect(notice).toHaveTextContent(
    'Sin conexión. Esto es lo que había el 21 de diciembre a las 19:10; puede haber cambiado.',
  )
  vi.useRealTimers()
})

it('does not say "ayer" of what the device kept on the 20th of the month before', async () => {
  asAnaOfBandA()
  todayIs21December2026()
  withTheSheetKeptSince(new Date(2026, 10, 20, 19, 10))
  withoutSignal()
  render(<Page />)

  const notice = await screen.findByText(/^Sin conexión\. Esto es lo que había/)

  expect(notice).toHaveTextContent(
    'Sin conexión. Esto es lo que había el 20 de noviembre a las 19:10; puede haber cambiado.',
  )
  vi.useRealTimers()
})

it('does not say "ayer" of what the device kept on the 20th of December a year before', async () => {
  asAnaOfBandA()
  todayIs21December2026()
  withTheSheetKeptSince(new Date(2025, 11, 20, 19, 10))
  withoutSignal()
  render(<Page />)

  const notice = await screen.findByText(/^Sin conexión\. Esto es lo que había/)

  expect(notice).toHaveTextContent(
    'Sin conexión. Esto es lo que había el 20 de diciembre a las 19:10; puede haber cambiado.',
  )
  vi.useRealTimers()
})

it('does not say "ayer" of what the device kept some days before in the same month', async () => {
  asAnaOfBandA()
  todayIs21December2026()
  withTheSheetKeptSince(new Date(2026, 11, 10, 19, 10))
  withoutSignal()
  render(<Page />)

  const notice = await screen.findByText(/^Sin conexión\. Esto es lo que había/)

  expect(notice).toHaveTextContent(
    'Sin conexión. Esto es lo que había el 10 de diciembre a las 19:10; puede haber cambiado.',
  )
  vi.useRealTimers()
})

it('calls a number written with blanks before its prefix', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, contact_phone: ' +44 20 7946 0958' })
  render(<Page />)

  const call = await screen.findByRole('link', { name: 'Llamar' })

  const number = screen.getByText('+442 079 460 958')
  expect(call).toHaveAttribute('href', 'tel:+442079460958')
  expect(number).toBeVisible()
})

it('calls a number of another country that has eleven digits', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, contact_phone: '+1 202 555 0123' })
  render(<Page />)

  const call = await screen.findByRole('link', { name: 'Llamar' })

  const number = screen.getByText('+120 255 501 23')
  expect(call).toHaveAttribute('href', 'tel:+12025550123')
  expect(number).toBeVisible()
})

it('writes a short number that starts with the prefix of Spain as it is', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, contact_phone: '+34 12345' })
  render(<Page />)

  await screen.findByRole('link', { name: 'Llamar' })

  const number = screen.getByText('+341 234 5')
  expect(number).toBeVisible()
})

it('offers no call when the contact only wrote the international prefix', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, contact_phone: '00' })
  render(<Page />)

  await screen.findByRole('link', { name: 'Abrir en el mapa' })

  const call = screen.queryByRole('link', { name: 'Llamar' })
  expect(call).not.toBeInTheDocument()
})

it('shows what the contact wrote without the blanks around it when it has no digits', async () => {
  asAnaOfBandA()
  withTheSheet({ ...gigSheetMock, contact_phone: '  sin móvil ' })
  render(<Page />)

  const written = await screen.findByText('sin móvil')

  expect(written.textContent).toBe('sin móvil')
})

it('leaves out of what to load a piece whose deal is closed, though the band said it brings its own', async () => {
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
        wanted: {
          id: 7,
          state: 'closed',
          deadline: '2026-12-12T12:00:00Z',
          replied: true,
          tense: false,
          deal_closed: true,
          plan_b: null,
          plan_b_enters: false,
        },
      },
    ],
  })
  render(<Page />)

  await screen.findByRole('link', { name: 'Llamar' })

  const bassCabinet = screen.queryByText('Bass cabinet')
  expect(bassCabinet).not.toBeInTheDocument()
})

it('puts among what to load a piece whose plan B is the band, once it enters', async () => {
  asAnaOfBandA()
  withTheSheet({
    ...gigSheetMock,
    pieces: [
      {
        ...bassCabinetMock,
        wanted: {
          id: 7,
          state: 'closed',
          deadline: '2026-12-12T12:00:00Z',
          replied: true,
          tense: false,
          deal_closed: false,
          plan_b: { provided_by: 'band', band: 1, played_with: null },
          plan_b_enters: true,
        },
      },
    ],
  })
  render(<Page />)

  const [carry] = await screen.findAllByRole('definition')

  expect(carry).toHaveTextContent(/^Bass cabinetVer la lista de carga$/)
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

  const call = await screen.findByRole('link', { name: 'Llamar' })
  expect(call).toBeInTheDocument()
  expect(navigation.replace).not.toHaveBeenCalled()
})
