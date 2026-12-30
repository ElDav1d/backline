import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { act, render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import { clickReconfirm, clickSignOut } from './helpers'
import { toReconfirmMock } from './mocks'

const leave = vi.fn()

// Leaving loads another page, so that nothing in memory is left: jsdom does
// not load pages.
beforeEach(() => {
  navigation.params = { deal: '1' }
  navigation.searchParams = new URLSearchParams()
  const { href, origin, pathname, search } = window.location
  vi.stubGlobal('location', {
    href,
    origin,
    pathname,
    search,
    replace: leave,
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function withTheSessionClosing() {
  server.use(
    http.delete(
      `${API_BASE}/session`,
      () => new HttpResponse(null, { status: 204 }),
    ),
  )
}

function withoutSignalToClose() {
  server.use(http.delete(`${API_BASE}/session`, () => HttpResponse.error()))
}

function withTheDealFailing() {
  server.use(
    http.get(
      `${API_BASE}/deals/:deal`,
      () => new HttpResponse(null, { status: 500 }),
    ),
  )
}

function withADealThatCannotBeReconfirmed() {
  server.use(
    http.get(`${API_BASE}/deals/:deal`, () =>
      HttpResponse.json(toReconfirmMock),
    ),
    http.post(
      `${API_BASE}/deals/:deal/reconfirmation`,
      () => new HttpResponse(null, { status: 500 }),
    ),
  )
}

it('offers to sign out, and says what is deleted, at the end of the deal', async () => {
  render(<Page />)

  const signOut = await screen.findByRole('button', { name: 'Cerrar sesión' })

  expect(signOut).toHaveAccessibleDescription(
    'Al cerrar sesión se borra de este dispositivo lo guardado para leer sin cobertura.',
  )
  const agreed = screen.getByText('Todo lo acordado')
  expect(agreed.compareDocumentPosition(signOut)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  )
})

it('offers to sign out when the deal could not be loaded', async () => {
  withTheDealFailing()
  render(<Page />)
  await screen.findByRole('button', { name: 'Volver a intentarlo' })

  const signOut = screen.getByRole('button', { name: 'Cerrar sesión' })

  expect(signOut).toBeVisible()
})

it('goes to identify oneself, and shows no deal any more, once signed out', async () => {
  withTheSessionClosing()
  render(<Page />)
  const label = await screen.findByText('Cerrado')

  await clickSignOut()

  await waitFor(() => {
    expect(leave).toHaveBeenCalledWith('/sign-in')
  })
  expect(label).not.toBeInTheDocument()
})

it('says it could not sign out without signal, and keeps showing the deal', async () => {
  withoutSignalToClose()
  render(<Page />)

  await clickSignOut()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(
      'No se ha podido cerrar la sesión. Comprueba la conexión y vuelve a intentarlo.',
    )
  })
  expect(alert.parentElement).toHaveFocus()
  const label = screen.getByText('Cerrado')
  expect(label).toBeVisible()
  expect(leave).not.toHaveBeenCalled()
})

it('says it could not sign out also when the deal could not be loaded', async () => {
  withTheDealFailing()
  withoutSignalToClose()
  render(<Page />)

  await clickSignOut()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(/no se ha podido cerrar la sesión/i)
  })
  expect(alert.parentElement).toHaveFocus()
})

it('says why it could not reconfirm after it could not sign out', async () => {
  withADealThatCannotBeReconfirmed()
  withoutSignalToClose()
  render(<Page />)
  await clickSignOut()
  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(/no se ha podido cerrar la sesión/i)
  })

  await clickReconfirm()

  await waitFor(() => {
    expect(alert).toHaveTextContent(/no se ha podido reconfirmar/i)
  })
})

it('stops showing the deal when the session closes in another tab', async () => {
  render(<Page />)
  const label = await screen.findByText('Cerrado')
  localStorage.setItem('session-closed-at', '1798628400000')

  act(() => {
    window.dispatchEvent(new StorageEvent('storage'))
  })

  expect(label).not.toBeInTheDocument()
  expect(leave).toHaveBeenCalledWith('/sign-in')
})
