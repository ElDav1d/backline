import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickCopy, typeDay, typeIn } from './helpers'
import { copyMock, linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock }
})

// Notes in `sent` what the page asks the API to copy.
function withTheCopySentTo(sent: unknown[]) {
  server.use(
    http.post(`${API_BASE}/gig-sheets/:link/copies`, async ({ request }) => {
      sent.push(await request.json())
      return HttpResponse.json(copyMock, { status: 201 })
    }),
  )
}

it('says next to the day, the venue and the city what is missing, and sends nothing', async () => {
  const sent: unknown[] = []
  withTheCopySentTo(sent)
  render(<Page />)

  await clickCopy()

  const day = await screen.findByLabelText(/día del concierto/i)
  const venue = screen.getByRole('textbox', { name: /^sala$/i })
  const city = screen.getByRole('textbox', { name: /^ciudad$/i })
  await waitFor(() => {
    expect(day).toHaveFocus()
  })
  expect(day).toBeInvalid()
  expect(day).toHaveAccessibleDescription('Elige el día del concierto.')
  expect(venue).toBeInvalid()
  expect(venue).toHaveAccessibleDescription('Escribe el nombre de la sala.')
  expect(city).toBeInvalid()
  expect(city).toHaveAccessibleDescription('Escribe la ciudad.')
  expect(sent).toEqual([])
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('points at the venue when it is the first one missing', async () => {
  render(<Page />)

  await typeDay('2026-12-26')
  await clickCopy()

  const venue = await screen.findByRole('textbox', { name: /^sala$/i })
  await waitFor(() => {
    expect(venue).toHaveFocus()
  })
})

it('points at the city when only it is missing, and sends nothing', async () => {
  const sent: unknown[] = []
  withTheCopySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-26')
  await typeIn(/^sala$/i, 'Venue B')
  await clickCopy()

  const city = await screen.findByRole('textbox', { name: /^ciudad$/i })
  await waitFor(() => {
    expect(city).toHaveFocus()
  })
  expect(sent).toEqual([])
})

it('points at a phone that is not one, keeps what was written and sends nothing', async () => {
  const sent: unknown[] = []
  withTheCopySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-26')
  await typeIn(/^sala$/i, 'Venue B')
  await typeIn(/^ciudad$/i, 'City B')
  await typeIn(/^teléfono$/i, 'hola')
  await clickCopy()

  const phone = await screen.findByRole('textbox', { name: /^teléfono$/i })
  const venue = screen.getByRole('textbox', { name: /^sala$/i })
  await waitFor(() => {
    expect(phone).toHaveFocus()
  })
  expect(phone).toHaveAccessibleDescription(
    'A ese teléfono le falta o le sobra algo. Escríbelo con sus 9 cifras, como 611 111 111.',
  )
  expect(venue).toHaveValue('Venue B')
  expect(sent).toEqual([])
})
