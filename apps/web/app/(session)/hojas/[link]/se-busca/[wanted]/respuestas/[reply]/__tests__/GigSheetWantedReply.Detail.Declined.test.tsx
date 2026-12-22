import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { gigSheetMock, declinedRepliesMock, linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(gigSheetMock),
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
