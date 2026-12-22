import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, within } from '@/testing/render'
import Page from '../page'
import { drumKitMock, gigSheetMock, linkMock } from './mocks'

// Ana, who plays the drums in Band A, said who she is on this device.
function asAnaOfBandA() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

function withAPieceThatBandBProvides() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({
        ...gigSheetMock,
        pieces: [{ ...drumKitMock, band: 2 }],
      }),
    ),
  )
}

it('says which band provides a piece, by its name', async () => {
  asAnaOfBandA()
  withAPieceThatBandBProvides()
  render(<Page />)

  const drums = await screen.findByRole('group', { name: 'Drum kit' })

  const provider = within(drums).getByText('La pone Band B')
  expect(provider).toBeVisible()
})
