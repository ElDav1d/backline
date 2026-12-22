import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, within } from '@/testing/render'
import Page from '../page'
import { chosenRepliesMock, linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock, wanted: '7' }
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link/wanted/:wanted/replies`, () =>
      HttpResponse.json(chosenRepliesMock),
    ),
  )
})

it('labels the chosen reply', async () => {
  render(<Page />)

  const list = await screen.findByRole('list', { name: '2 respuestas' })
  const first = within(list).getAllByRole('listitem')[0]
  expect(first).toHaveTextContent('Elegida')
})

it('does not label the replies that are not chosen', async () => {
  render(<Page />)

  const list = await screen.findByRole('list', { name: '2 respuestas' })
  const second = within(list).getAllByRole('listitem')[1]
  expect(second).not.toHaveTextContent('Elegida')
})
