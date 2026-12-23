import { expect, type Page } from '@playwright/test'
import {
  loseTheSignal,
  untilSaved,
  untilTheRestOfThePageIsSaved,
} from './offline.js'

// The script of the demo, of docs/discovery/03-solucion.md, «Demo», with the
// two phones it is shown on. It starts from two people already identified. How
// they get to be so on what is deployed, and how what this creates is deleted
// afterwards, is not decided (#80): until then no test runs it.

export interface Demo {
  // The phone of the band that travels, with a session.
  band: Page
  // The phone of whoever rents the piece, without one until they are chosen.
  supplier: Page
  // Where whoever rents the piece is told that they were chosen.
  supplierEmail: string
  // Opens the deal on the phone of whoever rents the piece, identified: in the
  // product it is the link of the email «Te han elegido».
  openTheDeal: (supplier: Page) => Promise<void>
}

const VENUE = 'Sala Boya Torcida (prueba)'
const TRAVELLING = 'Mudanza Perpetua'
const HOST = 'Persiana Coja'
const CABINET = 'Pantalla de bajo'

export async function playTheDemo({
  band,
  supplier,
  supplierEmail,
  openTheDeal,
}: Demo) {
  const sheet = await createTheSheet(band)

  // 0:10. The lineup, the pieces and who provides each one. The cabinet there
  // is does not fit whoever travels: theirs travels.
  await expect(row(band, 'Base de batería')).toContainText('Cubierta')
  await expect(row(band, 'Base de batería')).toContainText(`La pone ${HOST}`)
  await expect(row(band, CABINET)).toContainText('Viaja')
  await band.getByRole('link', { name: 'Ver la lista de carga' }).click()
  await expect(
    band.getByRole('list', { name: 'Cargáis', exact: true }),
  ).toContainText(CABINET)

  // 0:25. The wanted, with its deadline and its plan B.
  await band.goto(sheet)
  await band.getByRole('link', { name: CABINET }).click()
  await band.getByRole('link', { name: 'Publicar un «se busca»' }).click()
  await band.getByLabel('Fecha límite').fill(daysFromToday(10))
  await band.getByRole('radio', { name: 'Se toca con otra cosa' }).check()
  await band.getByLabel('Con qué se toca').fill('el 1×15 de la sala')
  await band.getByRole('button', { name: 'Publicar', exact: true }).click()
  await expect(row(band, CABINET)).toContainText('Se busca')
  await band.getByRole('link', { name: CABINET }).click()
  await band.getByRole('link', { name: 'Ver el «se busca»' }).click()
  await expect(
    band.getByText('Plan B: se toca con el 1×15 de la sala.'),
  ).toBeVisible()
  const wanted = band.url()

  // 0:40. Whoever rents opens the link they were sent, and replies without
  // identifying themselves.
  await supplier.goto(`/se-busca/${wanted.split('/').at(-1) ?? ''}`)
  await expect(supplier.getByRole('heading', { level: 1 })).toContainText(
    CABINET,
  )
  await supplier.getByRole('link', { name: 'Responder' }).click()
  await supplier.getByLabel('Qué pieza tienes').fill('Pantalla de bajo 4×10')
  await supplier.getByLabel('Especificaciones').fill('A 8 Ω, muy cuidada')
  await supplier.getByLabel('Cuánto pides').fill('40')
  await supplier.getByLabel('Tu correo').fill(supplierEmail)
  await supplier.getByRole('button', { name: 'Enviar la respuesta' }).click()
  await expect(
    supplier.getByRole('heading', { name: 'Respuesta enviada' }),
  ).toBeVisible()

  // 1:00. The reply arrives and it is chosen, which proposes the deal.
  await band.goto(wanted)
  await expect(row(band, 'Pantalla de bajo 4×10')).toContainText('40')
  await band.getByRole('link', { name: 'Pantalla de bajo 4×10' }).click()
  await band.getByRole('button', { name: 'Elegir esta respuesta' }).click()
  await expect(band.getByText(/^La has elegido\./)).toBeVisible()

  // 1:10. Whoever rents closes the deal.
  await openTheDeal(supplier)
  await expect(
    supplier.getByRole('heading', { name: 'Te han elegido' }),
  ).toBeVisible()
  await supplier.getByLabel('Tu nombre').fill('Bruno')
  await supplier.getByLabel('Tu teléfono').fill('000 000 000')
  await supplier.getByRole('button', { name: 'Aceptar el trato' }).click()
  await expect(supplier.getByText('Cerrado', { exact: true })).toBeVisible()

  // 1:25. The piece is covered, and the load list no longer has it.
  await band.goto(sheet)
  await expect(row(band, CABINET)).toContainText('Cubierta')
  await band.getByRole('link', { name: 'Ver la lista de carga' }).click()
  await expect(band.getByRole('list', { name: 'No cargáis' })).toContainText(
    'Base de batería',
  )
  await expect(row(band, CABINET)).toHaveCount(0)

  // 1:45, before 1:35, which leaves both phones without signal. The list of
  // their gigs: this one has nothing missing. The three dates in a row are the
  // example's, not this test's.
  await band.goto('/')
  await expect(row(band, 'Alicante')).toContainText('Todo resuelto')

  // 1:35. Without signal, the sheet and the deal are still read.
  await band.goto(sheet)
  await expect(row(band, CABINET)).toContainText('Cubierta')
  await readsItWithoutSignal(band, '"deal_closed":true')
  await expect(row(band, CABINET)).toContainText('Cubierta')
  await supplier.goto(new URL(supplier.url()).pathname)
  await expect(supplier.getByText('Cerrado', { exact: true })).toBeVisible()
  await readsItWithoutSignal(supplier, VENUE)
  await expect(supplier.getByText('Cerrado', { exact: true })).toBeVisible()
}

// The script starts with the sheet already created: here it is created as a
// person does. Returns its address.
async function createTheSheet(band: Page): Promise<string> {
  await band.goto('/')
  await band.getByRole('link', { name: 'Añadir un concierto' }).click()
  await band.getByLabel('Día del concierto').fill(daysFromToday(20))
  await band.getByLabel('Sala', { exact: true }).fill(VENUE)
  await band.getByLabel('Ciudad').fill('Alicante')
  await band.getByLabel('Dirección').fill('Calle del Ejemplo, 2')
  await band.getByLabel('Nombre', { exact: true }).fill('Olmo')
  await band.getByLabel('Teléfono').fill('000 000 000')
  await band.getByLabel('Banda 1').fill(TRAVELLING)
  const second = band.getByLabel('Banda 2')
  if (!(await second.isVisible()))
    await band.getByRole('button', { name: 'Añadir otra banda' }).click()
  await second.fill(HOST)
  await band.getByRole('button', { name: 'Añadir un concierto' }).click()

  await band.getByLabel('Tu nombre').fill('Olmo')
  await band.getByLabel('Tu banda').selectOption(TRAVELLING)
  await band.getByLabel('Tu papel en la banda').fill('bajo')
  await band.getByRole('button', { name: 'Ver la hoja' }).click()
  await expect(band.getByRole('heading', { level: 1 })).toHaveText(VENUE)
  const sheet = new URL(band.url()).pathname

  await addPiece(band, 'Base de batería', 'Sin caja ni platos', HOST)
  await addPiece(band, CABINET, '4×10, a 8 Ω', 'Nadie todavía')

  await band.getByRole('link', { name: 'Decir qué nos vale' }).click()
  await band
    .getByRole('group', { name: 'Base de batería' })
    .getByRole('radio', { name: 'Nos vale' })
    .check()
  await band
    .getByRole('group', { name: CABINET })
    .getByRole('radio', { name: 'Traemos lo nuestro' })
    .check()
  await band.getByRole('button', { name: 'Guardar' }).click()
  await expect(band.getByRole('heading', { level: 1 })).toHaveText(VENUE)
  return sheet
}

async function addPiece(band: Page, name: string, specs: string, who: string) {
  await band.getByRole('link', { name: 'Añadir una pieza' }).click()
  await band.getByLabel('Qué pieza es').fill(name)
  await band.getByLabel('Especificaciones').fill(specs)
  await band.getByLabel('Quién la pone').selectOption(who)
  await band.getByRole('button', { name: 'Guardar' }).click()
  await expect(row(band, name)).toBeVisible()
}

function row(page: Page, title: string) {
  return page.getByRole('listitem').filter({ hasText: title })
}

// Opens again, without signal, the page the phone is on, once the device has
// kept it with its data: `data` is something only the last read says.
async function readsItWithoutSignal(page: Page, data: string) {
  await untilSaved(page)
  await untilTheRestOfThePageIsSaved(page)
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem('REACT_QUERY_OFFLINE_CACHE')),
    )
    .toContain(data)
  await loseTheSignal(page.context(), page)
  await page.reload()
  await expect(page.getByText(/^Sin conexión\./)).toBeVisible({
    timeout: 15_000,
  })
}

// A day as a date field takes it.
function daysFromToday(days: number): string {
  const day = new Date()
  day.setDate(day.getDate() + days)
  return day.toISOString().slice(0, 10)
}
