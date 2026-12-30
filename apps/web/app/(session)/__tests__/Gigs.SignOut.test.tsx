import { server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { act, render, screen, waitFor } from '@/testing/render'
import Layout from '../layout'
import Page from '../page'
import {
  clickSignOut,
  clickTryAgain,
  withTheGigs,
  withTheListNeverArriving,
  withTheReadFailingOnce,
} from './helpers'
import { gigListMock, noGigsMock } from './mocks'

const leave = vi.fn()

// Leaving loads another page, so that nothing in memory is left: jsdom does
// not load pages.
beforeEach(() => {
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

function withTheSessionTakingLongToClose() {
  server.use(
    http.delete(`${API_BASE}/session`, async () => {
      await delay('infinite')
    }),
  )
}

function withoutSignalToClose() {
  server.use(http.delete(`${API_BASE}/session`, () => HttpResponse.error()))
}

function withTheApiFailingToClose() {
  server.use(
    http.delete(
      `${API_BASE}/session`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

// All the device keeps of a person.
const KEPT = {
  REACT_QUERY_OFFLINE_CACHE: '{"clientState":{"mutations":[],"queries":[]}}',
  'gig-sheet-draft': '{"venue":"Venue A"}',
  'declared-identity:link-a': '{"name":"Ana"}',
  'sign-in-return': '/hojas/link-a',
}

function withThingsKeptOnTheDevice() {
  Object.entries(KEPT).forEach(([key, value]) => {
    localStorage.setItem(key, value)
  })
}

function keptOnTheDevice() {
  return Object.keys(KEPT).filter((key) => localStorage.getItem(key) !== null)
}

function theSessionClosesInAnotherTab() {
  localStorage.setItem('session-closed-at', '1798628400000')
  act(() => {
    window.dispatchEvent(new StorageEvent('storage'))
  })
}

it('offers to sign out, and says what is deleted, under the list', async () => {
  render(<Page />)

  const signOut = await screen.findByRole('button', { name: 'Cerrar sesión' })

  expect(signOut).toHaveAccessibleDescription(
    'Al cerrar sesión se borra de este dispositivo lo guardado para leer sin cobertura.',
  )
  const privacy = screen.getByRole('link', {
    name: 'Qué hacemos con tus datos',
  })
  expect(signOut.compareDocumentPosition(privacy)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  )
})

it('offers to sign out to whoever has no gigs', async () => {
  withTheGigs(noGigsMock)
  render(<Page />)

  const signOut = await screen.findByRole('button', { name: 'Cerrar sesión' })

  expect(signOut).toBeVisible()
})

it('offers to sign out when the list could not be loaded', async () => {
  withTheReadFailingOnce(gigListMock)
  render(<Page />)
  await screen.findByRole('button', { name: 'Volver a intentarlo' })

  const signOut = screen.getByRole('button', { name: 'Cerrar sesión' })

  expect(signOut).toBeVisible()
})

it('does not offer to sign out before knowing whether there is a session', async () => {
  withTheListNeverArriving()
  render(<Page />)
  await screen.findByRole('heading', { level: 1, name: 'Tus conciertos' })

  const signOut = screen.queryByRole('button', { name: 'Cerrar sesión' })

  expect(signOut).not.toBeInTheDocument()
})

it('goes to identify oneself, and shows no gig any more, once signed out', async () => {
  withTheSessionClosing()
  render(<Page />)

  await clickSignOut()

  await waitFor(() => {
    expect(leave).toHaveBeenCalledWith('/sign-in')
  })
  const upcoming = screen.queryByRole('list', { name: 'Próximos' })
  expect(upcoming).not.toBeInTheDocument()
})

it('leaves nothing of the person on the device once signed out', async () => {
  withTheSessionClosing()
  withThingsKeptOnTheDevice()
  sessionStorage.setItem('sign-in-code-step', 'ana@mail.test')
  render(<Page />)

  await clickSignOut()

  await waitFor(() => {
    expect(leave).toHaveBeenCalled()
  })
  expect(keptOnTheDevice()).toEqual([])
  expect(sessionStorage.getItem('sign-in-code-step')).toBeNull()
})

it('says the session is closing while it does', async () => {
  withTheSessionTakingLongToClose()
  render(<Page />)

  await clickSignOut()

  const waiting = await screen.findByRole('button', {
    name: 'Cerrando sesión…',
  })
  expect(waiting).toBeVisible()
})

it('says it could not sign out without signal, and keeps everything', async () => {
  withoutSignalToClose()
  withThingsKeptOnTheDevice()
  render(<Page />)

  await clickSignOut()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(
      'No se ha podido cerrar la sesión. Comprueba la conexión y vuelve a intentarlo.',
    )
  })
  const upcoming = screen.getByRole('list', { name: 'Próximos' })
  expect(upcoming).toBeVisible()
  expect(keptOnTheDevice()).toEqual(Object.keys(KEPT))
  expect(leave).not.toHaveBeenCalled()
})

it('says it could not sign out when the session was not closed, and takes the focus there', async () => {
  withTheApiFailingToClose()
  render(<Page />)

  await clickSignOut()

  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(/no se ha podido cerrar la sesión/i)
  })
  expect(alert.parentElement).toHaveFocus()
  expect(leave).not.toHaveBeenCalled()
})

it('stops saying it could not sign out when the list is tried again', async () => {
  withTheApiFailingToClose()
  withTheReadFailingOnce(gigListMock)
  render(<Page />)
  await clickSignOut()
  const alert = await screen.findByRole('alert')
  await waitFor(() => {
    expect(alert).toHaveTextContent(/no se ha podido cerrar la sesión/i)
  })

  await clickTryAgain()

  await screen.findByRole('list', { name: 'Próximos' })
  expect(alert).toBeEmptyDOMElement()
})

it('stops showing the gigs when the session closes in another tab', async () => {
  render(
    <Layout>
      <Page />
    </Layout>,
  )
  const upcoming = await screen.findByRole('list', { name: 'Próximos' })

  theSessionClosesInAnotherTab()

  expect(upcoming).not.toBeInTheDocument()
  expect(leave).toHaveBeenCalledWith('/sign-in')
})

// The browser may keep the page whole and give it back as it was: its scripts
// did not run meanwhile, so it heard nothing.
it('shows no gig when going back to the page after the session closed', async () => {
  render(
    <Layout>
      <Page />
    </Layout>,
  )
  const upcoming = await screen.findByRole('list', { name: 'Próximos' })
  localStorage.setItem('session-closed-at', '1798628400000')

  act(() => {
    window.dispatchEvent(new Event('pageshow'))
  })

  expect(upcoming).not.toBeInTheDocument()
  expect(leave).toHaveBeenCalledWith('/sign-in')
})
