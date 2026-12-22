import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  chooseOption,
  clickSave,
  typeDeadline,
  typePlayedWith,
  clickWhileSaving,
} from './helpers'
import { closedSheetMock, linkMock, repliesMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
  // Today is 10 December 2026; the gig is on the 19th.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

function withSavingFailing() {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/deadline`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withSavingPending() {
  server.use(
    http.put(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/deadline`,
      async () => {
        await delay('infinite')
        return HttpResponse.json({})
      },
    ),
  )
}

function withTheSheetFailing() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withTheWantedClosed() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(closedSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json({ replies: [], actions: ['read_replies'] }),
    ),
  )
}

function withTheWantedExpired() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json({ ...repliesMock, actions: ['read_replies'] }),
    ),
  )
}

function withWhoAsksNotOrganizing() {
  server.use(
    http.get(
      `${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`,
      () => new HttpResponse(null, { status: 403 }),
    ),
  )
}

it('keeps what was written and says it could not save when the API fails', async () => {
  withSavingFailing()
  render(<Page />)
  await typeDeadline('2026-12-16')
  await chooseOption(/se toca con otra cosa/i)
  await typePlayedWith('El combo de la sala')

  await clickSave()

  const notice = await screen.findByRole('alert')
  const deadlineField = screen.getByLabelText(/fecha límite/i)
  const playedWithField = screen.getByRole('textbox', {
    name: /con qué se toca/i,
  })
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido guardar/i)
  })
  expect(notice.parentElement).toHaveFocus()
  expect(deadlineField).toHaveValue('2026-12-16')
  expect(playedWithField).toHaveValue('El combo de la sala')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('says it is saving, and does not let it be pressed again', async () => {
  withSavingPending()
  render(<Page />)
  await typeDeadline('2026-12-16')
  await clickSave()

  const savingButton = await screen.findByRole('button', {
    name: /guardando…/i,
  })
  expect(savingButton).toHaveAttribute('aria-disabled', 'true')
  await clickWhileSaving(savingButton)
  const stillSavingButton = screen.getByRole('button', {
    name: /guardando…/i,
  })
  expect(stillSavingButton).toHaveAttribute('aria-disabled', 'true')
  expect(navigation.push).not.toHaveBeenCalled()
})

it('says it could not open the sheet when it does not arrive, and offers nothing to save', async () => {
  withTheSheetFailing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const saveButton = screen.queryByRole('button', { name: /guardar/i })
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })
  expect(saveButton).not.toBeInTheDocument()
})

it('offers nothing to save in a wanted that was closed', async () => {
  withTheWantedClosed()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const saveButton = screen.queryByRole('button', { name: /guardar/i })
  expect(notice).toBeInTheDocument()
  expect(saveButton).not.toBeInTheDocument()
})

it('offers nothing to save in a wanted that expired', async () => {
  withTheWantedExpired()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const saveButton = screen.queryByRole('button', { name: /guardar/i })
  expect(notice).toBeInTheDocument()
  expect(saveButton).not.toBeInTheDocument()
})

it('offers nothing to save to whoever does not organize the gig', async () => {
  withWhoAsksNotOrganizing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const saveButton = screen.queryByRole('button', { name: /guardar/i })
  expect(notice).toBeInTheDocument()
  expect(saveButton).not.toBeInTheDocument()
})
