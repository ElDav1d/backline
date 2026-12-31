import { navigation } from './setupTests'
import { expect, it } from 'vitest'
import { DATA_CACHE_KEY } from '@/shared/data-cache/data-cache-key'
import { render, screen, waitFor, within } from '@/testing/render'
import Page from '../page'
import {
  clickGig,
  clickTryAgain,
  withTheGigs,
  withTheListNeverArriving,
  withTheReadFailingOnce,
  withoutSession,
} from './helpers'
import {
  coveredGigMock,
  gigListMock,
  missingGigMock,
  noGigsMock,
  pastGigMock,
} from './mocks'

function rowsOf(list: HTMLElement) {
  return within(list)
    .getAllByRole('listitem')
    .map((row) => row.textContent)
}

it('shows the gigs to come and the ones that are over, each in its list', async () => {
  render(<Page />)

  const upcoming = await screen.findByRole('list', { name: 'Próximos' })
  const past = screen.getByRole('list', { name: 'Pasados' })
  const upcomingRows = within(upcoming).getAllByRole('listitem')
  const pastRows = within(past).getAllByRole('listitem')
  expect(upcomingRows).toHaveLength(2)
  expect(pastRows).toHaveLength(1)
})

it('titles the page with a heading, and each list with a subheading', async () => {
  render(<Page />)
  await screen.findByRole('list', { name: 'Próximos' })

  const title = screen.getByRole('heading', { level: 1 })
  const sections = screen.getAllByRole('heading', { level: 2 })
  expect(title).toHaveTextContent('Tus conciertos')
  expect(sections.map((section) => section.textContent)).toEqual([
    'Próximos',
    'Pasados',
  ])
})

it('titles the tab with the title of the screen and the brand', async () => {
  render(<Page />)
  await screen.findByRole('list', { name: 'Próximos' })

  expect(document.title).toBe('Tus conciertos · noroadie')
})

it('moves the focus to the title when it opens', async () => {
  render(<Page />)
  await screen.findByRole('list', { name: 'Próximos' })

  const title = screen.getByRole('heading', { level: 1 })
  expect(title).toHaveFocus()
})

it('says in a gig to come with every piece solved that nothing is missing', async () => {
  withTheGigs({ upcoming: [coveredGigMock], past: [] })
  render(<Page />)

  const upcoming = await screen.findByRole('list', { name: 'Próximos' })

  expect(rowsOf(upcoming)).toEqual([
    'City AViernes 8 de eneroVenue A5 de 5 resueltasTodo resuelto',
  ])
})

it('says in a gig to come how many pieces are missing', async () => {
  withTheGigs({ upcoming: [missingGigMock], past: [] })
  render(<Page />)

  const upcoming = await screen.findByRole('list', { name: 'Próximos' })

  expect(rowsOf(upcoming)).toEqual([
    'City BViernes 15 de eneroVenue B4 de 5 resueltasFalta 1',
  ])
})

it('says how many are missing in the plural', async () => {
  withTheGigs({ upcoming: [{ ...missingGigMock, resolved: 3 }], past: [] })
  render(<Page />)

  const upcoming = await screen.findByRole('list', { name: 'Próximos' })

  const label = within(upcoming).getByText('Faltan 2')
  expect(label).toBeVisible()
})

it('says in the singular that the only piece of a gig is solved', async () => {
  withTheGigs({
    upcoming: [{ ...coveredGigMock, pieces: 1, resolved: 1 }],
    past: [],
  })
  render(<Page />)

  const upcoming = await screen.findByRole('list', { name: 'Próximos' })

  const count = within(upcoming).getByText('1 de 1 resuelta')
  expect(count).toBeVisible()
})

it('says that a gig without pieces has none, and has no label', async () => {
  withTheGigs({
    upcoming: [{ ...coveredGigMock, pieces: 0, resolved: 0 }],
    past: [],
  })
  render(<Page />)

  const upcoming = await screen.findByRole('list', { name: 'Próximos' })

  expect(rowsOf(upcoming)).toEqual([
    'City AViernes 8 de eneroVenue ATodavía sin piezas',
  ])
})

it('shows a gig that is over with its count and no label', async () => {
  render(<Page />)

  const past = await screen.findByRole('list', { name: 'Pasados' })

  expect(rowsOf(past)).toEqual([
    'City CViernes 11 de diciembreVenue C5 de 5 resueltas',
  ])
})

it('shows a gig that is over with pieces missing without saying so', async () => {
  withTheGigs({ upcoming: [], past: [{ ...pastGigMock, resolved: 2 }] })
  render(<Page />)

  const past = await screen.findByRole('list', { name: 'Pasados' })

  expect(rowsOf(past)).toEqual([
    'City CViernes 11 de diciembreVenue C2 de 5 resueltas',
  ])
})

it('asks in a gig that is over whether whoever rented the piece fulfilled, and says it is unmarked', async () => {
  withTheGigs({
    upcoming: [],
    past: [{ ...pastGigMock, to_mark: { name: 'Juan', deal: 7 } }],
  })
  render(<Page />)

  const past = await screen.findByRole('list', { name: 'Pasados' })

  expect(rowsOf(past)).toEqual([
    'City CViernes 11 de diciembreVenue C¿Cumplió Juan?Sin marcar',
  ])
  const label = within(past).getByText('Sin marcar')
  expect(label).toBeVisible()
})

it('asks about whoever rented the piece even when the gig has no pieces left to count', async () => {
  withTheGigs({
    upcoming: [],
    past: [
      {
        ...pastGigMock,
        pieces: 0,
        resolved: 0,
        to_mark: { name: 'Marta', deal: 8 },
      },
    ],
  })
  render(<Page />)

  const past = await screen.findByRole('list', { name: 'Pasados' })

  const question = within(past).getByText('¿Cumplió Marta?')
  const noPieces = within(past).queryByText('Todavía sin piezas')
  expect(question).toBeVisible()
  expect(noPieces).not.toBeInTheDocument()
})

it('goes to the deal from a gig with something to mark', async () => {
  withTheGigs({
    upcoming: [],
    past: [{ ...pastGigMock, to_mark: { name: 'Juan', deal: 7 } }],
  })
  render(<Page />)
  await screen.findByRole('list', { name: 'Pasados' })

  await clickGig('City C')

  expect(navigation.push).toHaveBeenCalledWith('/tratos/7')
})

it('goes to the gig sheet from a gig with nothing to mark', async () => {
  withTheGigs({ upcoming: [], past: [pastGigMock] })
  render(<Page />)
  await screen.findByRole('list', { name: 'Pasados' })

  await clickGig('City C')

  expect(navigation.push).toHaveBeenCalledWith('/hojas/link-past')
})

it('puts the venue in the title of a gig without a city, and does not repeat it', async () => {
  withTheGigs({ upcoming: [{ ...coveredGigMock, city: null }], past: [] })
  render(<Page />)

  const upcoming = await screen.findByRole('list', { name: 'Próximos' })

  const title = within(upcoming).getByRole('link', { name: 'Venue A' })
  expect(title).toBeVisible()
  expect(rowsOf(upcoming)).toEqual([
    'Venue AViernes 8 de enero5 de 5 resueltasTodo resuelto',
  ])
})

it('keeps the whole name of a city that is long', async () => {
  const longCity = 'Villanueva de la Serena de los Caballeros del Camino Real'
  withTheGigs({ upcoming: [{ ...coveredGigMock, city: longCity }], past: [] })
  render(<Page />)

  const title = await screen.findByRole('link', { name: longCity })

  expect(title).toBeVisible()
})

it('leads each gig to its sheet through its title', async () => {
  render(<Page />)

  const title = await screen.findByRole('link', { name: 'City A' })

  expect(title).toHaveAttribute('href', '/hojas/link-covered')
})

it('goes to the sheet when its gig is pressed', async () => {
  render(<Page />)

  await clickGig('City B')

  expect(navigation.push).toHaveBeenCalledWith('/hojas/link-missing')
})

it('leads to the form that adds a gig', async () => {
  render(<Page />)

  const add = await screen.findByRole('link', { name: 'Añadir un concierto' })

  expect(add).toHaveAttribute('href', '/hojas/nueva')
})

it('says what to do when whoever organizes has no gig, and offers to add one', async () => {
  withTheGigs(noGigsMock)
  render(<Page />)

  const add = await screen.findByRole('link', { name: 'Añadir un concierto' })

  const text = screen.getByText(
    'Todavía no tienes ninguno. Añade el primero y apunta qué se comparte esa noche y quién lo pone. Comencemos ya.',
  )
  expect(text).toBeVisible()
  expect(add).toBeVisible()
})

it('has no sections when whoever organizes has no gig', async () => {
  withTheGigs(noGigsMock)
  render(<Page />)
  await screen.findByRole('link', { name: 'Añadir un concierto' })

  const sections = screen.queryByRole('heading', { level: 2 })

  expect(sections).not.toBeInTheDocument()
})

it('says the list could not be loaded, and offers to try again', async () => {
  withTheReadFailingOnce(gigListMock)
  render(<Page />)

  const tryAgain = await screen.findByRole('button', {
    name: 'Volver a intentarlo',
  })

  const notice = screen.getByText(
    'No se han podido cargar tus conciertos. Comprueba la conexión y vuelve a intentarlo.',
  )
  expect(notice).toBeVisible()
  expect(tryAgain).toBeVisible()
})

it('does not offer to add a gig when the list could not be loaded', async () => {
  withTheReadFailingOnce(gigListMock)
  render(<Page />)
  await screen.findByRole('button', { name: 'Volver a intentarlo' })

  const add = screen.queryByRole('link', { name: 'Añadir un concierto' })

  expect(add).not.toBeInTheDocument()
})

it('shows the gigs when it is tried again and the list arrives', async () => {
  withTheReadFailingOnce(gigListMock)
  render(<Page />)

  await clickTryAgain()

  const upcoming = await screen.findByRole('list', { name: 'Próximos' })
  expect(upcoming).toBeVisible()
})

it('does not keep the list on the device, which does not say whose it is', async () => {
  render(<Page />)
  await screen.findByRole('list', { name: 'Próximos' })

  await waitFor(() => {
    expect(localStorage.getItem(DATA_CACHE_KEY)).not.toBeNull()
  })

  expect(localStorage.getItem(DATA_CACHE_KEY)).not.toContain('link-covered')
})

it('says the list is loading while it arrives, and that the first time may take a minute', async () => {
  withTheListNeverArriving()
  render(<Page />)

  const loading = await screen.findByText(
    'Cargando tu lista. La primera vez puede tardar un minuto.',
  )

  expect(loading).toBeVisible()
})

it('does not say the list could not be loaded while it arrives', async () => {
  withTheListNeverArriving()
  render(<Page />)
  await screen.findByRole('heading', { name: 'Tus conciertos' })

  const failed = screen.queryByText(/No se han podido cargar tus conciertos/)

  expect(failed).not.toBeInTheDocument()
})

it('stops saying the list is loading once it arrives', async () => {
  render(<Page />)
  await screen.findByRole('list', { name: 'Próximos' })

  const loading = screen.queryByText(/^Cargando tu lista/)

  expect(loading).not.toBeInTheDocument()
})

it('sends whoever is not identified to identify themselves, to come back to the list', async () => {
  withoutSession()
  render(<Page />)

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(
      '/sign-in?volver=%2F%3Fidentificado',
    )
  })
})

it('does not say the list could not be loaded to whoever is sent to identify themselves', async () => {
  withoutSession()
  render(<Page />)
  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalled()
  })

  const failed = screen.queryByText(/No se han podido cargar tus conciertos/)

  expect(failed).not.toBeInTheDocument()
})

it('says the list could not be loaded to whoever came back identified and is still refused', async () => {
  navigation.searchParams = new URLSearchParams({ identificado: '' })
  withoutSession()
  render(<Page />)

  const failed = await screen.findByText(
    'No se han podido cargar tus conciertos. Comprueba la conexión y vuelve a intentarlo.',
  )

  expect(failed).toBeVisible()
})

it('does not send again whoever came back identified and is still refused', async () => {
  navigation.searchParams = new URLSearchParams({ identificado: '' })
  withoutSession()
  render(<Page />)
  await screen.findByRole('button', { name: 'Volver a intentarlo' })

  expect(navigation.replace).not.toHaveBeenCalled()
})

it('takes the mark of coming back identified from the address once the list arrives', async () => {
  navigation.searchParams = new URLSearchParams({ identificado: '' })
  render(<Page />)
  await screen.findByRole('list', { name: 'Próximos' })

  expect(navigation.replace).toHaveBeenCalledWith('/')
})

it('leaves the address as it is when the list arrives to whoever did not come back identified', async () => {
  render(<Page />)
  await screen.findByRole('list', { name: 'Próximos' })

  expect(navigation.replace).not.toHaveBeenCalled()
})

it('does not say there are no gigs when there are', async () => {
  withTheGigs({ upcoming: [coveredGigMock], past: [pastGigMock] })
  render(<Page />)
  await screen.findByRole('list', { name: 'Próximos' })

  const empty = screen.queryByText(/^Todavía no tienes ninguno/)

  expect(empty).not.toBeInTheDocument()
})
