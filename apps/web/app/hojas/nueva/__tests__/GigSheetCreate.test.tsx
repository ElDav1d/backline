import { navigation, server } from './setupTests'
import { delay, http, HttpResponse } from 'msw'
import { Activity } from 'react'
import { expect, it } from 'vitest'
import { API_BASE } from '@/shared/api/api-base'
import { render, screen, waitFor } from '@/testing/render'
import Page from '../page'
import {
  clickAddBand,
  clickCreate,
  clickWhileCreating,
  pressEnter,
  pressEnterIn,
  pressShiftTab,
  typeDay,
  typeIn,
  typeTime,
} from './helpers'
import { gigSheetMock, linkMock } from './mocks'

function withTheBodySentTo(sent: unknown[]) {
  server.use(
    http.post(`${API_BASE}/gig-sheets`, async ({ request }) => {
      sent.push(await request.json())
      return HttpResponse.json(gigSheetMock, { status: 201 })
    }),
  )
}

function withCreateFailing() {
  server.use(
    http.post(
      `${API_BASE}/gig-sheets`,
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
}

function withCreatePending() {
  server.use(
    http.post(`${API_BASE}/gig-sheets`, async () => {
      await delay('infinite')
      return HttpResponse.json(gigSheetMock, { status: 201 })
    }),
  )
}

it('opens under a title that has the focus', async () => {
  render(<Page />)

  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Añadir un concierto',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
})

it('leads back to the list of gigs', async () => {
  render(<Page />)

  const toTheGigs = await screen.findByRole('link', { name: 'Tus conciertos' })

  expect(toTheGigs).toHaveAttribute('href', '/')
})

it('reaches the way back from the title with the keyboard and follows it with Enter', async () => {
  render(<Page />)
  const title = await screen.findByRole('heading', {
    level: 1,
    name: 'Añadir un concierto',
  })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })

  await pressShiftTab()

  const toTheGigs = screen.getByRole('link', { name: 'Tus conciertos' })
  expect(toTheGigs).toHaveFocus()
  await pressEnter()
  expect(navigation.push).toHaveBeenCalledWith('/')
})

it('arrives with two bands to write', async () => {
  render(<Page />)

  const firstBand = await screen.findByRole('textbox', { name: 'Banda 1' })
  const secondBand = screen.getByRole('textbox', { name: 'Banda 2' })
  const thirdBand = screen.queryByRole('textbox', { name: 'Banda 3' })
  expect(firstBand).toBeInTheDocument()
  expect(secondBand).toBeInTheDocument()
  expect(thirdBand).not.toBeInTheDocument()
})

it.each([
  'El concierto',
  'A quién llamar',
  'Horarios',
  'Las bandas del cartel',
])('has the section %s as a group under its title', async (name) => {
  render(<Page />)

  const section = await screen.findByRole('group', { name })
  expect(section).toBeInTheDocument()
})

it('sends what was written and opens the gig sheet by its link', async () => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^dirección$/i, 'Calle Mayor, 12')
  await typeIn(/^nombre$/i, 'Contact A')
  await typeIn(/^teléfono$/i, '600000000')
  await typeTime(/prueba de sonido/i, '17:00')
  await typeTime(/^concierto$/i, '21:30')
  await typeIn(/^banda 1$/i, 'Band A')
  await typeIn(/^banda 2$/i, 'Band B')
  await clickCreate()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
  expect(sent).toEqual([
    {
      gig_date: '2026-12-19',
      venue: 'Venue A',
      city: 'City A',
      address: 'Calle Mayor, 12',
      contact_name: 'Contact A',
      contact_phone: '600000000',
      soundcheck_time: '17:00',
      gig_time: '21:30',
      end_time: null,
      bands: ['Band A', 'Band B'],
    },
  ])
})

it('does not send what was left empty', async () => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalled()
  })
  expect(sent).toMatchObject([{ bands: ['Band A'], address: null }])
})

it('creates it with the Enter key', async () => {
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^banda 1$/i, 'Band A')
  await pressEnterIn(/^sala$/i)

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalledWith(`/hojas/${linkMock}`)
  })
})

it('says next to each field what is missing and how to fix it', async () => {
  render(<Page />)

  await clickCreate()

  const dayField = await screen.findByLabelText(/día del concierto/i)
  const venueField = screen.getByRole('textbox', { name: /^sala$/i })
  const cityField = screen.getByRole('textbox', { name: /^ciudad$/i })
  const bandField = screen.getByRole('textbox', { name: 'Banda 1' })
  expect(dayField).toBeInvalid()
  expect(dayField).toHaveAccessibleDescription('Elige el día del concierto.')
  expect(venueField).toBeInvalid()
  expect(venueField).toHaveAccessibleDescription(
    'Escribe el nombre de la sala.',
  )
  expect(cityField).toBeInvalid()
  expect(cityField).toHaveAccessibleDescription('Escribe la ciudad.')
  expect(bandField).toBeInvalid()
  expect(bandField).toHaveAccessibleDescription('Escribe al menos una banda.')
})

it('sends nothing while something required is missing', async () => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await clickCreate()

  const dayField = await screen.findByLabelText(/día del concierto/i)
  await waitFor(() => {
    expect(dayField).toBeInvalid()
  })
  expect(sent).toEqual([])
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('sends nothing and points at the city when only the city is missing', async () => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  const cityField = await screen.findByRole('textbox', { name: /^ciudad$/i })
  await waitFor(() => {
    expect(cityField).toHaveFocus()
  })
  expect(cityField).toBeInvalid()
  expect(cityField).toHaveAccessibleDescription('Escribe la ciudad.')
  expect(sent).toEqual([])
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('moves the focus to the first field with an error and keeps what was written', async () => {
  render(<Page />)

  await typeIn(/^dirección$/i, 'Calle Mayor, 12')
  await clickCreate()

  const dayField = await screen.findByLabelText(/día del concierto/i)
  const addressField = screen.getByRole('textbox', { name: /^dirección$/i })
  await waitFor(() => {
    expect(dayField).toHaveFocus()
  })
  expect(addressField).toHaveValue('Calle Mayor, 12')
})

it('does not check anything while it is being written', async () => {
  render(<Page />)

  await typeIn(/^sala$/i, 'V')

  const venueField = screen.getByRole('textbox', { name: /^sala$/i })
  expect(venueField).toBeValid()
})

it('adds a band and moves the focus to it', async () => {
  render(<Page />)

  await clickAddBand()

  const thirdBand = await screen.findByRole('textbox', { name: 'Banda 3' })
  await waitFor(() => {
    expect(thirdBand).toHaveFocus()
  })
})

it('says it is creating, and does not let it be pressed again', async () => {
  withCreatePending()
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  const creatingButton = await screen.findByRole('button', {
    name: 'Añadiendo…',
  })
  expect(creatingButton).toHaveAttribute('aria-disabled', 'true')
  await clickWhileCreating(creatingButton)
  const stillCreatingButton = screen.getByRole('button', { name: 'Añadiendo…' })
  expect(stillCreatingButton).toHaveAttribute('aria-disabled', 'true')
})

it('says it could not create it, with the focus on the notice and what was written still there', async () => {
  withCreateFailing()
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  const notice = await screen.findByRole('alert')
  const venueField = screen.getByRole('textbox', { name: /^sala$/i })
  const createButton = screen.getByRole('button', {
    name: 'Añadir un concierto',
  })
  await waitFor(() => {
    expect(notice).toHaveTextContent(
      'No se ha podido añadir el concierto. Lo escrito sigue aquí: vuelve a intentarlo.',
    )
  })
  await waitFor(() => {
    expect(notice.parentElement).toHaveFocus()
  })
  expect(venueField).toHaveValue('Venue A')
  expect(createButton).not.toHaveAttribute('aria-disabled', 'true')
})

it('does not send times when none was written', async () => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  await waitFor(() => {
    expect(navigation.replace).toHaveBeenCalled()
  })
  expect(sent).toMatchObject([
    { soundcheck_time: null, gig_time: null, end_time: null },
  ])
})

it('sends nothing when only the day is missing', async () => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  const dayField = await screen.findByLabelText(/día del concierto/i)
  await waitFor(() => {
    expect(dayField).toBeInvalid()
  })
  expect(sent).toEqual([])
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('sends nothing when only the venue is missing', async () => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  const venueField = await screen.findByRole('textbox', { name: /^sala$/i })
  await waitFor(() => {
    expect(venueField).toBeInvalid()
  })
  expect(sent).toEqual([])
  expect(navigation.replace).not.toHaveBeenCalled()
})

it('sends nothing and points at the venue and the city when only blanks are written there', async () => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeDay('2030-02-01')
  await typeIn(/^sala$/i, '   ')
  await typeIn(/^ciudad$/i, '  ')
  await typeIn(/^banda 1$/i, '  ')
  await typeIn(/^banda 2$/i, 'Band B')
  await clickCreate()

  const venueField = await screen.findByRole('textbox', { name: /^sala$/i })
  const cityField = screen.getByRole('textbox', { name: /^ciudad$/i })
  const bandField = screen.getByRole('textbox', { name: 'Banda 1' })
  const dayField = screen.getByLabelText(/día del concierto/i)
  await waitFor(() => {
    expect(venueField).toBeInvalid()
  })
  expect(cityField).toBeInvalid()
  expect(bandField).toBeInvalid()
  expect(dayField).toBeValid()
  expect(sent).toEqual([])
})

// Next.js keeps the screen it leaves, hidden, and shows it again as it was.
it('arrives empty, with the focus on the title, after a gig was added', async () => {
  const { rerender } = render(
    <Activity mode="visible">
      <Page />
    </Activity>,
  )
  await clickCreate()
  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickAddBand()
  await clickCreate()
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
  expect(venue).toHaveValue('')
  const thirdBand = screen.queryByRole('textbox', { name: 'Banda 3' })
  expect(thirdBand).not.toBeInTheDocument()
  const title = screen.getByRole('heading', { level: 1 })
  await waitFor(() => {
    expect(title).toHaveFocus()
  })
})

it.each([
  '611111111',
  '611 111 111',
  '611-111-111',
  '+34 611 111 111',
  '0034 611 111 111',
  '000 000 000',
])('sends the phone written %s', async (phone) => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^teléfono$/i, phone)
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  await waitFor(() => {
    expect(sent).toMatchObject([{ contact_phone: phone }])
  })
})

it.each([
  'hola',
  '611 111 11',
  '611 111 1111',
  '611 111 11a',
  '+33 611 111 111',
  '0033 611 111 111',
  '0034 61111',
  '0033 12345',
])(
  'sends nothing with the phone written %s, and says so on its field',
  async (written) => {
    const sent: unknown[] = []
    withTheBodySentTo(sent)
    render(<Page />)

    await typeDay('2026-12-19')
    await typeIn(/^sala$/i, 'Venue A')
    await typeIn(/^ciudad$/i, 'City A')
    await typeIn(/^teléfono$/i, written)
    await typeIn(/^banda 1$/i, 'Band A')
    await clickCreate()

    const phone = await screen.findByRole('textbox', { name: /^teléfono$/i })
    const venue = screen.getByRole('textbox', { name: /^sala$/i })
    await waitFor(() => {
      expect(phone).toHaveFocus()
    })
    expect(phone).toBeInvalid()
    expect(phone).toHaveAccessibleDescription(
      'A ese teléfono le falta o le sobra algo. Escríbelo con sus 9 cifras, como 611 111 111.',
    )
    expect(venue).toHaveValue('Venue A')
    expect(sent).toEqual([])
  },
)

it('points at the phone before the first band when both have an error', async () => {
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^teléfono$/i, 'hola')
  await clickCreate()

  const phone = await screen.findByRole('textbox', { name: /^teléfono$/i })
  await waitFor(() => {
    expect(phone).toHaveFocus()
  })
})

it('takes a phone of only blanks as not written', async () => {
  const sent: unknown[] = []
  withTheBodySentTo(sent)
  render(<Page />)

  await typeDay('2026-12-19')
  await typeIn(/^sala$/i, 'Venue A')
  await typeIn(/^ciudad$/i, 'City A')
  await typeIn(/^teléfono$/i, '  ')
  await typeIn(/^banda 1$/i, 'Band A')
  await clickCreate()

  await waitFor(() => {
    expect(sent).toMatchObject([{ contact_phone: null }])
  })
})
