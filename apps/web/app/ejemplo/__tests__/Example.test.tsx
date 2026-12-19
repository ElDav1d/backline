import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'

it('shows that the API answers when the public page opens', async () => {
  render(await Page())

  const status = screen.getByRole('status')
  expect(status).toHaveTextContent(/la api responde/i)
})

it('links to the screen with a session', async () => {
  render(await Page())

  const link = screen.getByRole('link', { name: /ver la pantalla con sesión/i })
  expect(link).toHaveAttribute('href', '/ejemplo/con-sesion')
})
