import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import type { components } from '@/shared/api/schema'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { linkMock, otherSheetMock, venueSheetMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
  // Today is 10 December 2026; the gig is on the 19th.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

function withTheSheetOf(sheet: components['schemas']['GigSheetResponse']) {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.json(sheet)),
  )
}

const title = /cambiar la fecha límite o el plan b/i

it('opens with the title of the screen, and the focus on it', async () => {
  render(<Page />)

  const heading = await screen.findByRole('heading', { level: 1, name: title })
  await waitFor(() => {
    expect(heading).toHaveFocus()
  })
})

it('opens with the published deadline', async () => {
  render(<Page />)

  const deadlineField = await screen.findByLabelText(/fecha límite/i)
  expect(deadlineField).toHaveValue('2026-12-14')
})

it('opens with the plan B in which a band provides the piece', async () => {
  render(<Page />)

  const option = await screen.findByRole('radio', {
    name: /la pone alguien del cartel o la sala/i,
  })
  const whoField = screen.getByRole('combobox', { name: /quién la pone/i })
  expect(option).toBeChecked()
  expect(whoField).toHaveDisplayValue('Band B')
})

it('opens with the plan B in which the venue provides the piece', async () => {
  withTheSheetOf(venueSheetMock)
  render(<Page />)

  const whoField = await screen.findByRole('combobox', {
    name: /quién la pone/i,
  })
  expect(whoField).toHaveDisplayValue('La sala')
})

it('opens with the plan B that says what it is played with', async () => {
  withTheSheetOf(otherSheetMock)
  render(<Page />)

  const option = await screen.findByRole('radio', {
    name: /se toca con otra cosa/i,
  })
  const playedWithField = screen.getByRole('textbox', {
    name: /con qué se toca/i,
  })
  expect(option).toBeChecked()
  expect(playedWithField).toHaveValue('Una pantalla prestada')
})

it('does not ask for the piece or its specs', async () => {
  render(<Page />)

  await screen.findByRole('heading', { level: 1, name: title })
  const fields = screen.queryByRole('textbox')
  expect(fields).not.toBeInTheDocument()
})

it('leads back to the wanted from the bar on top', async () => {
  render(<Page />)

  const back = await screen.findByRole('link', { name: /pantalla de bajo/i })
  expect(back).toHaveAttribute('href', `/hojas/${linkMock}/se-busca/7`)
})
