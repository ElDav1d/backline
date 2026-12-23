import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { cleanup, render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickCreate, typeDay, typeIn } from './helpers'
import { gigSheetMock, linkMock, notSignedInMock } from './mocks'

function withNobodySignedIn() {
  server.use(
    http.post(`${API_BASE}/gig-sheets`, () =>
      HttpResponse.json(notSignedInMock, { status: 401 }),
    ),
  )
}

function withTheBodySentTo(sent: unknown[]) {
  server.use(
    http.post(`${API_BASE}/gig-sheets`, async ({ request }) => {
      sent.push(await request.json())
      return HttpResponse.json(gigSheetMock, { status: 201 })
    }),
  )
}

// What the person does before being sent to identify themselves.
async function writeAndCreateWithNobodySignedIn() {
  withNobodySignedIn()
  const written = render(<Page />)
  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^dirección$/i, 'Calle Mayor, 12')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()
  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalled()
  })
  written.unmount()
  cleanup()
}

// The person comes back from identifying, as the address says.
function comingBackIdentified() {
  navigation.searchParams = new URLSearchParams('identificado=1')
}

it('sends the person to identify themselves when nobody is signed in, and brings them back here', async () => {
  withNobodySignedIn()
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  await waitFor(() => {
    expect(navigation.push).toHaveBeenCalledWith(
      '/sign-in?volver=%2Fhojas%2Fnueva%3Fidentificado%3D1',
    )
  })
})

it('creates the gig sheet with what was written when the person comes back identified', async () => {
  await writeAndCreateWithNobodySignedIn()
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  comingBackIdentified()

  render(<Page />)

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toMatchObject([
    {
      venue: 'Venue A',
      city: 'City A',
      address: 'Calle Mayor, 12',
      bands: ['Band A'],
    },
  ])
})

it('sends what a draft from before the city was asked had, without breaking', async () => {
  localStorage.setItem(
    'gig-sheet-draft',
    JSON.stringify({
      gigDate: '2026-12-19',
      venue: 'Venue A',
      address: '',
      contactName: '',
      contactPhone: '',
      soundcheckTime: '',
      gigTime: '',
      endTime: '',
      bands: ['Band A'],
    }),
  )
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  comingBackIdentified()

  render(<Page />)

  await waitFor(() => {
    expect(sent).toMatchObject([{ venue: 'Venue A', city: '' }])
  })
})

it('shows what was written, and sends no more trips to identify, when it still could not be created', async () => {
  await writeAndCreateWithNobodySignedIn()
  navigation.push.mockClear()
  comingBackIdentified()

  render(<Page />)

  const notice = await screen.findByRole('alert')
  const venueField = screen.getByRole('textbox', { name: /^sala$/i })
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido añadir el concierto/i)
  })
  expect(venueField).toHaveValue('Venue A')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('does not keep what was written once it has been used', async () => {
  await writeAndCreateWithNobodySignedIn()
  comingBackIdentified()
  const comeBack = render(<Page />)
  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido añadir el concierto/i)
  })
  comeBack.unmount()
  cleanup()
  navigation.searchParams = new URLSearchParams()

  render(<Page />)

  const venueField = await screen.findByRole('textbox', { name: /^sala$/i })
  expect(venueField).toHaveValue('')
})

it('does not send what was written when the person opens the screen without coming back from identifying, and does not keep it', async () => {
  await writeAndCreateWithNobodySignedIn()
  const sent: unknown[] = []
  withTheBodySentTo(sent)

  const opened = render(<Page />)

  const venueField = await screen.findByRole('textbox', { name: /^sala$/i })
  expect(venueField).toHaveValue('')
  expect(sent).toEqual([])
  opened.unmount()
  cleanup()
  comingBackIdentified()
  render(<Page />)
  const againVenueField = await screen.findByRole('textbox', {
    name: /^sala$/i,
  })
  expect(againVenueField).toHaveValue('')
  expect(sent).toEqual([])
})

// What was written before identifying, kept as a draft, and a create that
// still fails when the person comes back: the posts it receives are written
// down in `sent`.
function withTheCreateFailingAndWrittenDown(sent: unknown[]) {
  server.use(
    http.post(`${API_BASE}/gig-sheets`, async ({ request }) => {
      sent.push(await request.json())
      return new HttpResponse(null, { status: 503 })
    }),
  )
}

it('sends nothing the second time when the draft that came back had no first band', async () => {
  localStorage.setItem(
    'gig-sheet-draft',
    JSON.stringify({
      gigDate: '2026-12-19',
      venue: 'Venue A',
      city: 'City A',
      bands: [],
    }),
  )
  const sent: unknown[] = []
  withTheCreateFailingAndWrittenDown(sent)
  comingBackIdentified()
  render(<Page />)
  await screen.findByRole('alert')

  await clickCreate()

  const dayField = await screen.findByLabelText(/día del concierto/i)
  await waitFor(() => {
    expect(dayField).toBeValid()
  })
  expect(sent).toHaveLength(1)
})

it('sends nothing the second time when the draft that came back had a day of only blanks', async () => {
  localStorage.setItem(
    'gig-sheet-draft',
    JSON.stringify({
      gigDate: '  ',
      venue: 'Venue A',
      city: 'City A',
      bands: ['Band A'],
    }),
  )
  const sent: unknown[] = []
  withTheCreateFailingAndWrittenDown(sent)
  comingBackIdentified()
  render(<Page />)
  await screen.findByRole('alert')

  await clickCreate()

  const dayField = await screen.findByLabelText(/día del concierto/i)
  await waitFor(() => {
    expect(dayField).toBeInvalid()
  })
  expect(sent).toHaveLength(1)
})
