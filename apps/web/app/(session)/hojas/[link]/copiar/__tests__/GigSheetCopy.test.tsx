import { navigation, server } from './setupTests'
import { http, HttpResponse } from 'msw'
import { Activity } from 'react'
import { beforeEach, expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  clickBackToTheSheet,
  clickCopy,
  typeDay,
  typeIn,
  typeTime,
} from './helpers'
import { copyLinkMock, copyMock, linkMock } from './mocks'

beforeEach(() => {
  navigation.params = { link: linkMock }
})

// Notes in `sent` what the page asks the API to copy, and from which sheet.
function withTheCopySentTo(sent: unknown[]) {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets/:link/copies`,
      async ({ params, request }) => {
        sent.push({ link: params.link, body: await request.json() })
        return HttpResponse.json(copyMock, { status: 201 })
      },
    ),
  )
}

it('opens under a title that has the focus, and titles the tab with it', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Copiar la hoja',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
  expect(document.title).toBe('Copiar la hoja · noroadie')
})

it('says what the new gig sheet brings and what it does not', async () => {
  render(<Page />)
  await screen.findByRole('button', { name: 'Copiar la hoja' })

  const whatComes = screen.getByText(/^la hoja nueva trae/i)

  expect(whatComes).toHaveTextContent(
    'La hoja nueva trae las bandas y las piezas de esta, con sus especificaciones y con la banda que pone cada una. No trae los «se busca», los tratos ni lo que cada banda dijo que le vale. Lo que ponía la sala queda por decidir.',
  )
})

it('arrives with every field empty, and does not ask for the bands', async () => {
  render(<Page />)

  const venue = await screen.findByRole('textbox', { name: 'Sala' })
  const day = screen.getByLabelText('Día del concierto')
  const city = screen.getByRole('textbox', { name: 'Ciudad' })
  const address = screen.getByRole('textbox', { name: 'Dirección' })
  const contactName = screen.getByRole('textbox', { name: 'Nombre' })
  const contactPhone = screen.getByRole('textbox', { name: 'Teléfono' })
  const soundcheck = screen.getByLabelText('Prueba de sonido')
  const gigTime = screen.getByLabelText('Concierto')
  const end = screen.getByLabelText('Final')
  const band = screen.queryByRole('textbox', { name: /banda/i })
  expect(venue).toHaveValue('')
  expect(day).toHaveValue('')
  expect(city).toHaveValue('')
  expect(address).toHaveValue('')
  expect(contactName).toHaveValue('')
  expect(contactPhone).toHaveValue('')
  expect(soundcheck).toHaveValue('')
  expect(gigTime).toHaveValue('')
  expect(end).toHaveValue('')
  expect(band).not.toBeInTheDocument()
})

it('copies the gig sheet with what was written and opens the new one, without keeping the form behind', async () => {
  const sent: unknown[] = []
  withTheCopySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-26')
  await typeIn(/^sala$/i, ' Venue B ')
  await typeIn(/^ciudad$/i, 'City B')
  await typeIn(/^dirección$/i, 'Calle Mayor, 14')
  await typeIn(/^nombre$/i, 'Contact B')
  await typeIn(/^teléfono$/i, '611111111')
  await typeTime(/prueba de sonido/i, '18:00')
  await typeTime(/^concierto$/i, '22:00')
  await typeTime(/^final$/i, '23:30')
  await clickCopy()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${copyLinkMock}`)
  })
  expect(navigation.push).not.toHaveBeenCalled()
  expect(sent).toEqual([
    {
      link: linkMock,
      body: {
        gig_date: '2026-12-26',
        venue: 'Venue B',
        city: 'City B',
        address: 'Calle Mayor, 14',
        contact_name: 'Contact B',
        contact_phone: '611111111',
        soundcheck_time: '18:00',
        gig_time: '22:00',
        end_time: '23:30',
      },
    },
  ])
})

it('copies it with only the day, the venue and the city', async () => {
  const sent: unknown[] = []
  withTheCopySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-26')
  await typeIn(/^sala$/i, 'Venue B')
  await typeIn(/^ciudad$/i, 'City B')
  await clickCopy()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${copyLinkMock}`)
  })
  expect(sent).toEqual([
    {
      link: linkMock,
      body: {
        gig_date: '2026-12-26',
        venue: 'Venue B',
        city: 'City B',
        address: null,
        contact_name: null,
        contact_phone: null,
        soundcheck_time: null,
        gig_time: null,
        end_time: null,
      },
    },
  ])
})

it('goes back to the gig sheet it copies without copying anything', async () => {
  render(<Page />)

  await clickBackToTheSheet()

  expect(navigation.push).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('says next to the button who keeps what is written, and leads to what is done with it', async () => {
  render(<Page />)

  const toThePolicy = await screen.findByRole('link', {
    name: /qué hacemos con tus datos/i,
  })
  const line = screen.getByText(/david vivó, responsable de noroadie/i)

  expect(toThePolicy).toHaveAttribute('href', '/privacidad')
  expect(line).toHaveTextContent(
    'David Vivó, responsable de noroadie, guarda estos datos para organizar el concierto. Puedes pedir verlos, corregirlos o borrarlos. Si son de otra persona, avísala antes.',
  )
})

// Next.js keeps the screen it leaves, hidden, and shows it again as it was.
it('arrives empty, with the focus on the title, after a copy', async () => {
  const { rerender } = render(
    <Activity mode="visible">
      <Page />
    </Activity>,
  )
  await clickCopy()
  await typeDay('2026-12-26')
  await typeIn(/^sala$/i, 'Venue B')
  await typeIn(/^ciudad$/i, 'City B')
  await clickCopy()
  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalled()
  })

  rerender(
    <Activity mode="hidden">
      <Page />
    </Activity>,
  )
  rerender(
    <Activity mode="visible">
      <Page />
    </Activity>,
  )

  const venue = screen.getByRole('textbox', { name: 'Sala' })
  const title = screen.getByRole('heading', { level: 1 })
  expect(venue).toHaveValue('')
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
})
