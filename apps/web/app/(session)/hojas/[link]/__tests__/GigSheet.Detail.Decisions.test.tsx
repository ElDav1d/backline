import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, within } from '@/testing/render'
import Page from '../page'
import { bassCabinetMock, gigSheetMock, linkMock } from './mocks'

function withTheLink() {
  navigation.params = { link: linkMock }
  localStorage.setItem(
    `declared-identity:${linkMock}`,
    JSON.stringify({ name: 'Ana', band: 1, role: 'batería' }),
  )
}

// Band B said that whoever provides the bass cabinet suits it, which is not
// the same as bringing its own.
function withAPieceThatABandFindsFitting() {
  server.use(
    http.get(`${API_BASE}/gig-sheets/:link`, () =>
      HttpResponse.json({
        ...gigSheetMock,
        pieces: [
          {
            ...bassCabinetMock,
            decisions: [
              {
                band: 2,
                decision: 'accepts_shared',
                declared_by: 'Declarer A',
                declared_role: 'Role A',
                declared_at: '2026-12-12T10:00:00Z',
              },
            ],
          },
        ],
      }),
    ),
  )
}

it('keeps a piece uncovered when a band only said that what is provided suits it', async () => {
  withTheLink()
  withAPieceThatABandFindsFitting()
  render(<Page />)

  const uncovered = await screen.findByRole('list', { name: 'Sin cubrir' })
  const rows = within(uncovered).getAllByRole('listitem')
  expect(rows.map((row) => row.textContent)).toEqual([
    'Bass cabinetNadie la pone todavíaSin cubrir',
  ])
})
