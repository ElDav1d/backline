import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  clickCopy,
  clickWhileCopying,
  pressEnterIn,
  typeDay,
  typeIn,
} from './helpers'
import { copyMock, linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock }
})

function withTheCopyFailing() {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets/:link/copies`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withoutConnectionToCopy() {
  server.use(
    http.post(`${API_BASE}/gig-sheets/:link/copies`, () =>
      HttpResponse.error(),
    ),
  )
}

// Notes in `asked` each copy the page asks for, which never ends.
function withTheCopyPending(asked: unknown[]) {
  server.use(
    http.post(`${API_BASE}/gig-sheets/:link/copies`, async ({ request }) => {
      asked.push(await request.json())
      await delay('infinite')
      return HttpResponse.json(copyMock, { status: 201 })
    }),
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

function withoutSignalOnThePhone() {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.error()),
  )
}

async function writeTheNewNight() {
  await typeDay('2026-12-26')
  await typeIn(/^sala$/i, 'Venue B')
  await typeIn(/^ciudad$/i, 'City B')
}

it('says it could not copy it when the copy fails, with the focus on the notice and what was written still there', async () => {
  withTheCopyFailing()
  render(<Page />)
  await writeTheNewNight()

  await clickCopy()

  const notice = await screen.findByRole('alert')
  const venue = screen.getByRole('textbox', { name: /^sala$/i })
  const copyButton = screen.getByRole('button', { name: 'Copiar la hoja' })
  await waitFor(() => {
    expect(notice).toHaveTextContent(
      'No se ha podido copiar la hoja. Vuelve a intentarlo.',
    )
  })
  await waitFor(() => {
    expect(notice.parentElement).toHaveFocus()
  })
  expect(venue).toHaveValue('Venue B')
  expect(copyButton).not.toHaveAttribute('aria-disabled', 'true')
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('says it could not copy it when there is no connection', async () => {
  withoutConnectionToCopy()
  render(<Page />)
  await writeTheNewNight()

  await clickCopy()

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido copiar la hoja/i)
  })
})

it('says it is copying, and asks for a single copy however many times it is pressed', async () => {
  const asked: unknown[] = []
  withTheCopyPending(asked)
  render(<Page />)
  await writeTheNewNight()

  await clickCopy()

  const copyingButton = await screen.findByRole('button', {
    name: 'Copiando la hoja…',
  })
  expect(copyingButton).toHaveAttribute('aria-disabled', 'true')
  await clickWhileCopying(copyingButton)
  await pressEnterIn(/^sala$/i)
  const stillCopyingButton = screen.getByRole('button', {
    name: 'Copiando la hoja…',
  })
  expect(stillCopyingButton).toHaveAttribute('aria-disabled', 'true')
  await waitFor(() => {
    expect(asked).toHaveLength(1)
  })
})

it('says it could not open the gig sheet, and offers nothing to copy, when it does not arrive', async () => {
  withTheSheetFailing()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  const copyButton = screen.queryByRole('button', { name: /copiar/i })
  expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  expect(copyButton).not.toBeInTheDocument()
})

it('says it could not open the gig sheet without signal, instead of opening for ever', async () => {
  withoutSignalOnThePhone()
  render(<Page />)

  const notice = await screen.findByRole('alert')
  expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
})
