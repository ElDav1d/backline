import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { vi } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { screen } from '@/testing/render'
import Page from '../page'
import { openWantedMock } from './mocks'
import { server } from './setupTests'

const params = Promise.resolve({ wanted: '7' })

// Opens the page of replying to wanted 7 at `now`.
export async function openThePage(now: Date) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
  return Page({ params })
}

// Notes in `sent` what the page asks the API to take.
export function withWhatIsSentNotedIn(sent: unknown[]) {
  server.use(
    http.post(
      `${API_BASE}/wanted/:wanted/replies`,
      async ({ params, request }) => {
        sent.push({ wanted: params.wanted, body: await request.json() })
        return HttpResponse.json(openWantedMock)
      },
    ),
  )
}

export function withTheSendFailing() {
  server.use(
    http.post(
      `${API_BASE}/wanted/:wanted/replies`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

export function withTheSendPending() {
  server.use(
    http.post(`${API_BASE}/wanted/:wanted/replies`, async () => {
      await delay('infinite')
      return HttpResponse.json({})
    }),
  )
}

export async function write(name: RegExp, text: string) {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name })
  await user.type(field, text)
}

export async function writeEverything() {
  const user = userEvent.setup()
  const piece = await screen.findByRole('textbox', {
    name: /qué pieza tienes/i,
  })
  const specs = await screen.findByRole('textbox', {
    name: /especificaciones/i,
  })
  const price = await screen.findByRole('textbox', { name: /cuánto pides/i })
  const email = await screen.findByRole('textbox', { name: /tu correo/i })
  await user.type(piece, 'Pantalla de bajo 4×10')
  await user.type(specs, 'Ampeg, 4×10 a 8 Ω')
  await user.type(price, '40,5')
  await user.type(email, 'ana@correo.es')
}

export async function paste(name: RegExp, text: string) {
  const user = userEvent.setup()
  const field = await screen.findByRole('textbox', { name })
  await user.click(field)
  await user.paste(text)
}

export async function tickThatTheyKnowMe() {
  const user = userEvent.setup()
  const option = await screen.findByRole('checkbox', {
    name: /alguien del cartel me conoce/i,
  })
  await user.click(option)
}

export async function clickSend() {
  const user = userEvent.setup()
  const button = await screen.findByRole('button', {
    name: /enviar la respuesta/i,
  })
  await user.click(button)
}

// The API says the wanted no longer admits replies.
export function withTheWantedClosed() {
  server.use(
    http.get('http://api.test/wanted/:wanted', () =>
      HttpResponse.json(
        { code: 'wanted_closed_by_organizer' },
        { status: 403 },
      ),
    ),
  )
}

// The API says the wanted was closed while the person was writing.
export function withTheWantedClosedWhileWriting() {
  server.use(
    http.post(`${API_BASE}/wanted/:wanted/replies`, () =>
      HttpResponse.json({ code: 'wanted_expired' }, { status: 403 }),
    ),
  )
}

// The API says there is no such wanted.
export function withNoWanted() {
  server.use(
    http.get('http://api.test/wanted/:wanted', () =>
      HttpResponse.json({ code: 'wanted_not_found' }, { status: 404 }),
    ),
  )
}

// The API takes the reply again, after having failed.
export function withTheSendWorkingAgain() {
  server.use(
    http.post(`${API_BASE}/wanted/:wanted/replies`, () =>
      HttpResponse.json(openWantedMock),
    ),
  )
}

export const clickPrivacyLink = async () => {
  const user = userEvent.setup()
  const link = await screen.findByRole('link', {
    name: 'Qué hacemos con tus datos',
  })
  await user.click(link)
}
