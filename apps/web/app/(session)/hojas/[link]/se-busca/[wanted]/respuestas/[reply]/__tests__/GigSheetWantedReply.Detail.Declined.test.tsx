import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { contactSheetMock, declinedRepliesMock, linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(contactSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(declinedRepliesMock),
    ),
  )
})

it('says whoever replied can no longer bring it', async () => {
  render(<Page />)

  const notice = await screen.findByText(
    'Quien respondió ya no puede llevarla. Elige otra respuesta.',
  )
  expect(notice).toBeInTheDocument()
})

it('does not offer to choose it again', async () => {
  render(<Page />)

  await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  const choose = screen.queryByRole('button', { name: 'Elegir esta respuesta' })
  expect(choose).not.toBeInTheDocument()
})
