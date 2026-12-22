import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen } from '@/testing/render'
import Page from '../page'
import { expiredRepliesMock, expiredSheetMock, linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7', reply: '1' }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json(expiredSheetMock),
    ),
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(expiredRepliesMock),
    ),
  )
})

it('says the deadline is over and no reply can be chosen any more', async () => {
  render(<Page />)

  const notice = await screen.findByText(
    'Se acabó el plazo sin trato. Ya no se puede elegir ninguna.',
  )
  expect(notice).toBeInTheDocument()
})

it('keeps showing the reply once the deadline is over', async () => {
  render(<Page />)

  const specs = await screen.findByText('4×10, a 8 Ω. Con ruedas.')
  expect(specs).toBeInTheDocument()
})

it('does not offer to choose it once the deadline is over', async () => {
  render(<Page />)

  await screen.findByRole('heading', {
    level: 1,
    name: 'Pantalla de bajo 4×10, a 8 Ω',
  })
  const choose = screen.queryByRole('button', { name: 'Elegir esta respuesta' })
  expect(choose).not.toBeInTheDocument()
})
