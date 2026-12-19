import { server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import { ApiStatusScreen } from '../ApiStatusScreen'

function withApiDown() {
  server.use(
    http.get(
      `${API_BASE}/health`,
      () => new HttpResponse(null, { status: 500 }),
    ),
  )
}

it('shows that the API answers when the screen opens', async () => {
  render(<ApiStatusScreen />)

  const status = screen.getByRole('status')
  await waitFor(() => {
    expect(status).toHaveTextContent(/la api responde/i)
  })
})

it('shows the status saved on the device when the screen opens again without the API', async () => {
  // Arrange
  const { unmount } = render(<ApiStatusScreen />)
  const firstStatus = screen.getByRole('status')
  await waitFor(() => {
    expect(firstStatus).toHaveTextContent(/la api responde/i)
  })
  unmount()
  withApiDown()

  // Act
  render(<ApiStatusScreen />)

  // Assert
  const status = screen.getByRole('status')
  await waitFor(() => {
    expect(status).toHaveTextContent(/la api responde/i)
  })
})

it('links to the public page', () => {
  render(<ApiStatusScreen />)

  const link = screen.getByRole('link', { name: /ver la página pública/i })
  expect(link).toHaveAttribute('href', '/ejemplo')
})
