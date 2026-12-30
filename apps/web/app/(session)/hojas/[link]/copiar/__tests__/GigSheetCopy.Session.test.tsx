import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { Activity } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickCopy, typeDay, typeIn } from './helpers'
import { gigSheetOfAnotherMock, linkMock, notAllowedMock } from './mocks'

const toIdentify =
  '/sign-in?volver=%2Fhojas%2FZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v%2Fcopiar%3Fidentificado'

beforeEach(() => {
  navigation.params = { link: linkMock }
})

// As whoever has no session, or does not organize it, reads the sheet.
function withoutLeaveToCopy() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(gigSheetOfAnotherMock),
    ),
  )
}

function withTheSheetNeverArriving() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, async () => {
      await delay('infinite')
      return new HttpResponse(null)
    }),
  )
}

// The session ran out once the sheet was read.
function withTheCopyRefused() {
  server.use(
    http.post(`${API_BASE}/gig-sheets/:link/copies`, () =>
      HttpResponse.json(notAllowedMock, { status: 403 }),
    ),
  )
}

function withoutSignalAfterReading() {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () => HttpResponse.error()),
  )
}

function comingBackIdentified() {
  navigation.searchParams = new URLSearchParams('identificado')
}

// Next.js keeps the page it leaves, hidden, and shows it again as it was.
function PageKept({ mode }: { mode: 'visible' | 'hidden' }) {
  return (
    <Activity mode={mode}>
      <Page />
    </Activity>
  )
}

it('sends whoever may not copy the sheet to identify themselves, and brings them back here', async () => {
  withoutLeaveToCopy()
  render(<Page />)

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(toIdentify)
  })
  const copyButton = screen.queryByRole('button', { name: /copiar/i })
  expect(copyButton).not.toBeInTheDocument()
})

it('sends whoever is refused the copy to identify themselves, and brings them back here', async () => {
  withTheCopyRefused()
  render(<Page />)
  await typeDay('2026-12-26')
  await typeIn(/^sala$/i, 'Venue B')
  await typeIn(/^ciudad$/i, 'City B')

  await clickCopy()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(toIdentify)
  })
  const notice = screen.queryByText(/no se ha podido copiar/i)
  expect(notice).not.toBeInTheDocument()
})

it('says that only whoever organizes it may copy it, without the form, to whoever comes back identified and still may not', async () => {
  withoutLeaveToCopy()
  comingBackIdentified()
  render(<Page />)

  const said = await screen.findByText(/^solo quien organiza/i)
  const copyButton = screen.queryByRole('button', { name: /copiar/i })
  const venue = screen.queryByRole('textbox', { name: /^sala$/i })
  const toTheSheet = screen.getByRole('link', { name: 'Venue A' })
  expect(said).toHaveTextContent(
    'Solo quien organiza esta hoja puede copiarla.',
  )
  expect(copyButton).not.toBeInTheDocument()
  expect(venue).not.toBeInTheDocument()
  expect(toTheSheet).toHaveAttribute(
    'href',
    '/hojas/Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v',
  )
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('lets whoever organizes it copy it when they come back identified, and drops the mark of the trip', async () => {
  comingBackIdentified()
  render(<Page />)

  const copyButton = await screen.findByRole('button', {
    name: 'Copiar la hoja',
  })
  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(
      '/hojas/Zm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9vYmFyZm9v/copiar',
    )
  })
  expect(copyButton).toBeInTheDocument()
})

it('does not take what was read before identifying for a refusal, while the sheet is read again', async () => {
  withoutLeaveToCopy()
  const { rerender } = render(<PageKept mode="visible" />)
  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(toIdentify)
  })
  rerender(<PageKept mode="hidden" />)
  withTheSheetNeverArriving()
  comingBackIdentified()

  rerender(<PageKept mode="visible" />)

  const opening = await screen.findByText(/^abriendo la hoja/i)
  const said = screen.queryByText(/^solo quien organiza/i)
  expect(opening).toBeVisible()
  expect(said).not.toBeInTheDocument()
})

it('does not keep what was written when it sends the person to identify themselves', async () => {
  withTheCopyRefused()
  const { rerender } = render(<PageKept mode="visible" />)
  await typeDay('2026-12-26')
  await typeIn(/^sala$/i, 'Venue B')
  await typeIn(/^ciudad$/i, 'City B')
  await clickCopy()
  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(toIdentify)
  })
  rerender(<PageKept mode="hidden" />)
  comingBackIdentified()

  rerender(<PageKept mode="visible" />)

  const venue = await screen.findByRole('textbox', { name: /^sala$/i })
  expect(venue).toHaveValue('')
})

it('does not send anybody to identify themselves without signal, with what was read before', async () => {
  withoutLeaveToCopy()
  const { rerender } = render(<PageKept mode="visible" />)
  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(toIdentify)
  })
  rerender(<PageKept mode="hidden" />)
  navigation.replace.mockClear()
  withoutSignalAfterReading()

  rerender(<PageKept mode="visible" />)

  const notice = await screen.findByRole('alert')
  await waitFor(() => {
    expect(notice).toHaveTextContent(/no se ha podido cargar la hoja/i)
  })
  expect(navigation.replace).not.toHaveBeenCalled()
})
