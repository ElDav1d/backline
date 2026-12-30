import { server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'
import {
  openThePage,
  readTheMetadata,
  withNoWanted,
  withNothingButThePiece,
  withTheWantedClosed,
} from './helpers'
import { today } from './mocks'

it('shows the piece, where and when, its specs and until when it can be replied to', async () => {
  render(await openThePage(today))

  const title = screen.getByRole('heading', {
    level: 1,
    name: /se busca pantalla de bajo/i,
  })
  const city = screen.getByText('Vitoria-Gasteiz')
  const dayAndVenue = screen.getByText('Sábado 19 de diciembre, en La sala.')
  const specsLabel = screen.getByText(/^especificaciones/i)
  const deadlineLabel = screen.getByText(/^se puede responder hasta/i)
  const specs = specsLabel.nextElementSibling
  const deadline = deadlineLabel.nextElementSibling
  const whatToDo = screen.getByText(/no hace falta darse de alta/i)
  expect(title).toBeInTheDocument()
  expect(city).toBeInTheDocument()
  expect(dayAndVenue).toBeInTheDocument()
  expect(specs).toHaveTextContent('4×10, a 8 Ω. Con ruedas.')
  expect(deadline).toHaveTextContent('El sábado 12 de diciembre')
  expect(whatToDo).toBeInTheDocument()
})

it('leaves the title of the tab to its metadata while it can be replied to', async () => {
  render(await openThePage(today))

  expect(document.title).toBe('')
})

it('titles the tab with the brand alone once it is closed', async () => {
  withTheWantedClosed('wanted_closed_by_deal')

  render(await openThePage(today))

  expect(document.title).toBe('noroadie')
})

it('puts the focus on the title when it opens', async () => {
  render(await openThePage(today))

  const title = screen.getByRole('heading', { level: 1 })
  expect(title).toHaveFocus()
})

it('offers to reply', async () => {
  render(await openThePage(today))

  const reply = screen.getByRole('link', { name: 'Responder' })
  expect(reply).toHaveAttribute('href', '/se-busca/7/responder')
})

it('leads to what else is wanted in its city', async () => {
  render(await openThePage(today))

  const board = screen.getByRole('link', {
    name: 'Ver qué más se busca en Vitoria-Gasteiz',
  })
  expect(board).toHaveAttribute('href', '/tablon/Vitoria-Gasteiz')
})

it('leads to no board when its city was not written', async () => {
  withNothingButThePiece()

  render(await openThePage(today))

  const board = screen.queryByRole('link', { name: /se busca en/i })
  expect(board).not.toBeInTheDocument()
})

it('leads to no board once it is closed', async () => {
  withTheWantedClosed('wanted_closed_by_deal')

  render(await openThePage(today))

  const board = screen.queryByRole('link', { name: /se busca en/i })
  expect(board).not.toBeInTheDocument()
})

it.each([
  ['wanted_closed_by_deal', 'Ya hay trato. Este «se busca» está cerrado.'],
  ['wanted_expired', 'Se acabó el plazo para responder.'],
  ['wanted_closed_by_organizer', 'Ya no se busca esta pieza.'],
])(
  'says only what happened when the API answers %s',
  async (code, sentence) => {
    withTheWantedClosed(code)

    render(await openThePage(today))

    const title = screen.getByRole('heading', { level: 1 })
    const piece = screen.queryByText(/pantalla de bajo/i)
    const city = screen.queryByText('Vitoria-Gasteiz')
    const reply = screen.queryByRole('link', { name: 'Responder' })
    expect(title).toHaveTextContent(sentence)
    expect(piece).not.toBeInTheDocument()
    expect(city).not.toBeInTheDocument()
    expect(reply).not.toBeInTheDocument()
  },
)

it('says the deadline passed, and nothing else, when what was saved is past it', async () => {
  render(await openThePage(new Date('2026-12-12T22:59:00Z')))

  const title = screen.getByRole('heading', { level: 1 })
  const piece = screen.queryByText(/pantalla de bajo/i)
  const venue = screen.queryByText(/la sala/i)
  const city = screen.queryByText('Vitoria-Gasteiz')
  expect(title).toHaveTextContent('Se acabó el plazo para responder.')
  expect(piece).not.toBeInTheDocument()
  expect(venue).not.toBeInTheDocument()
  expect(city).not.toBeInTheDocument()
})

it('leaves out the specs, the venue and the city when they were not written', async () => {
  withNothingButThePiece()

  render(await openThePage(today))

  const day = screen.getByText('Sábado 19 de diciembre.')
  const specs = screen.queryByText(/^especificaciones/i)
  expect(day).toBeInTheDocument()
  expect(specs).not.toBeInTheDocument()
})

it('is not found when the wanted does not exist', async () => {
  withNoWanted()

  await expect(openThePage(today)).rejects.toThrow('NEXT_NOT_FOUND')
})

it('is not found when the address is no wanted', async () => {
  await expect(
    Page({ params: Promise.resolve({ wanted: 'abc' }) }),
  ).rejects.toThrow('NEXT_NOT_FOUND')
})

it('shares a card with the piece, the city and the day, and its title', async () => {
  const metadata = await readTheMetadata(today)

  expect(metadata.title).toBe('Se busca Pantalla de bajo')
  expect(metadata.robots).toBeUndefined()
  expect(metadata.openGraph?.url).toBe('https://web.test/se-busca/7')
  expect(metadata.openGraph?.images).toEqual([
    {
      url: '/se-busca/7/tarjeta',
      width: 1200,
      height: 630,
      alt: 'Se busca Pantalla de bajo, en Vitoria-Gasteiz, el sábado 19 de diciembre',
    },
  ])
})

it('shares no card, and leaves the search engines, once it is closed', async () => {
  withTheWantedClosed('wanted_closed_by_deal')

  const metadata = await readTheMetadata(today)

  expect(metadata.openGraph).toBeUndefined()
  expect(metadata.robots).toEqual({ index: false, follow: false })
})

it('shares no card once what was saved is past its deadline', async () => {
  const metadata = await readTheMetadata(new Date('2026-12-13T00:00:00Z'))

  expect(metadata.openGraph).toBeUndefined()
})

it('sends nothing of the wanted to the browser when what was saved is past its deadline', async () => {
  const page = await openThePage(new Date('2026-12-12T22:59:00Z'))

  // What the page hands to the browser goes inside its HTML.
  const sent = JSON.stringify(page.props)
  expect(sent).not.toMatch(
    /pantalla de bajo|la sala|vitoria|4×10|2026-12-19|diciembre/i,
  )
})

// The API gives a deadline that is already the next day at the venue.
function withTheDeadlineAtHalfPastEleven() {
  server.use(
    http.get('http://api.test/wanted/:wanted', () =>
      HttpResponse.json({
        id: 7,
        piece: 'Combo',
        gig_date: '2026-12-19',
        deadline: '2026-12-12T23:30:00Z',
        actions: ['read_wanted', 'reply'],
      }),
    ),
  )
}

it('fails when the API closes a wanted for a reason nobody knows', async () => {
  withTheWantedClosed('wanted_unknown')

  await expect(openThePage(today)).rejects.toThrow('GET /wanted/7: 403')
})

it('says the day of the deadline at the venue, whatever the clock of the device says', async () => {
  withTheDeadlineAtHalfPastEleven()
  const before = process.env.TZ
  process.env.TZ = 'America/New_York'
  try {
    render(await openThePage(today))
  } finally {
    process.env.TZ = before
  }

  const deadlineLabel = screen.getByText(/^se puede responder hasta/i)
  const deadline = deadlineLabel.nextElementSibling
  expect(deadline).toHaveTextContent('El domingo 13 de diciembre')
})

it('still admits replies on the last second before its deadline', async () => {
  render(await openThePage(new Date('2026-12-12T22:58:59Z')))

  const title = screen.getByRole('heading', {
    level: 1,
    name: /se busca pantalla de bajo/i,
  })
  const reply = screen.getByRole('link', { name: 'Responder' })
  expect(title).toBeInTheDocument()
  expect(reply).toBeInTheDocument()
})

it('shares no card at the instant of its deadline', async () => {
  const metadata = await readTheMetadata(new Date('2026-12-12T22:59:00Z'))

  expect(metadata.openGraph).toBeUndefined()
})
