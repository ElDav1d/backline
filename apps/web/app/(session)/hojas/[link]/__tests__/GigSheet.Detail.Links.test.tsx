import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickLink, pressEnter, pressShiftTab } from './helpers'
import { gigSheetMock, linkMock } from './mocks'

function whoSaidTheyAreAna() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

function withAReadThatNeverEnds() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, async () => {
      await delay('infinite')
      return new HttpResponse(null)
    }),
  )
}

function withTheReadFailing() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withoutSignalOnThePhone() {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.error()),
  )
}

function withASheetTheyMayCopy() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({
        ...gigSheetMock,
        actions: ['read_gig_sheet', 'copy_gig_sheet'],
      }),
    ),
  )
}

it('leads back to the list of gigs', async () => {
  whoSaidTheyAreAna()
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Venue A' })

  const toTheGigs = screen.getByRole('link', { name: 'Tus conciertos' })

  expect(toTheGigs).toHaveAttribute('href', '/')
})

it('leads back to the list of gigs while the gig sheet loads', async () => {
  whoSaidTheyAreAna()
  withAReadThatNeverEnds()
  render(<Page />)

  const toTheGigs = await screen.findByRole('link', { name: 'Tus conciertos' })

  expect(toTheGigs).toHaveAttribute('href', '/')
})

it('leads back to the list of gigs when the gig sheet could not be loaded', async () => {
  whoSaidTheyAreAna()
  withTheReadFailing()
  render(<Page />)
  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })

  const toTheGigs = screen.getByRole('link', { name: 'Tus conciertos' })

  expect(toTheGigs).toHaveAttribute('href', '/')
})

it('leads back to the list of gigs without signal', async () => {
  whoSaidTheyAreAna()
  withoutSignalOnThePhone()
  render(<Page />)
  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })

  const toTheGigs = screen.getByRole('link', { name: 'Tus conciertos' })

  expect(toTheGigs).toHaveAttribute('href', '/')
})

it('reaches the way back from the title with the keyboard and follows it with Enter', async () => {
  whoSaidTheyAreAna()
  render(<Page />)
  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Venue A',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })

  await pressShiftTab()

  const toTheGigs = screen.getByRole('link', { name: 'Tus conciertos' })
  expect(toTheGigs).toHaveFocus()
  await pressEnter()
  expect(navigation.push).toHaveBeenCalledWith('/')
})

it('leads to what falls to the person on the day', async () => {
  whoSaidTheyAreAna()
  render(<Page />)

  const toTheDay = await screen.findByRole('link', { name: 'Lo que te toca' })

  expect(toTheDay).toHaveAttribute('href', `/hojas/${linkMock}/dia`)
})

it('leads to the load list', async () => {
  whoSaidTheyAreAna()
  render(<Page />)

  const toTheList = await screen.findByRole('link', {
    name: 'Ver la lista de carga',
  })

  expect(toTheList).toHaveAttribute('href', `/hojas/${linkMock}/lista-de-carga`)
})

it('goes to the day without loading the page again when the link is pressed', async () => {
  whoSaidTheyAreAna()
  render(<Page />)

  await clickLink('Lo que te toca')

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/dia`)
})

it('leads whoever organizes it to copy it', async () => {
  whoSaidTheyAreAna()
  withASheetTheyMayCopy()
  render(<Page />)

  const toCopy = await screen.findByRole('link', { name: 'Copiar esta hoja' })

  expect(toCopy).toHaveAttribute('href', `/hojas/${linkMock}/copiar`)
})

it('goes to copy it without loading the page again when the link is pressed', async () => {
  whoSaidTheyAreAna()
  withASheetTheyMayCopy()
  render(<Page />)

  await clickLink('Copiar esta hoja')

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}/copiar`)
})

it('does not offer to copy it to whoever does not organize it', async () => {
  whoSaidTheyAreAna()
  render(<Page />)
  await screen.findByRole('link', { name: 'Ver la lista de carga' })

  const toCopy = screen.queryByRole('link', { name: /copiar/i })

  expect(toCopy).not.toBeInTheDocument()
})
