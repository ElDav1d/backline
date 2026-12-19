import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import { ApiStatusPublicScreen } from '../ApiStatusPublicScreen'
import { healthMock } from './mocks'

it('shows that the API answers when the public page opens', () => {
  render(<ApiStatusPublicScreen health={healthMock} />)

  const status = screen.getByRole('status')
  expect(status).toHaveTextContent(/la api responde/i)
})

it('links to the screen with a session', () => {
  render(<ApiStatusPublicScreen health={healthMock} />)

  const link = screen.getByRole('link', { name: /ver la pantalla con sesión/i })
  expect(link).toHaveAttribute('href', '/ejemplo/con-sesion')
})
