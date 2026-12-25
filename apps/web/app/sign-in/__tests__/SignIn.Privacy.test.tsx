import './setupTests'
import { expect, it } from 'vitest'
import { render, screen } from '@/testing/render'
import Page from '../page'

it('says next to the button who keeps what is written, and what for', async () => {
  render(<Page />)

  const emailField = await screen.findByRole('textbox', { name: /tu correo/i })
  const line = screen.getByText(/david vivó, responsable de bookliner/i)

  expect(emailField).toBeInTheDocument()
  expect(line).toHaveTextContent(
    'David Vivó, responsable de bookliner, guarda tu correo para que puedas entrar. Puedes pedir verlo, corregirlo o borrarlo.',
  )
})

it('links from there to what is done with the data', async () => {
  render(<Page />)

  const link = await screen.findByRole('link', {
    name: /qué hacemos con tus datos/i,
  })

  expect(link).toHaveAttribute('href', '/privacidad')
})
