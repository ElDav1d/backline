// @vitest-environment node

import './setupTests'
import { expect, it } from 'vitest'
import { furthestDark, rowsOf } from '@/testing/png'
import {
  askForTheCard,
  withNoWanted,
  withTheWanted,
  withTheWantedClosed,
} from './helpers'
import { CITY, DAY, PIECE, today } from './mocks'

it('gives the card as a PNG image while the wanted admits replies', async () => {
  const response = await askForTheCard('7', today)

  expect(response.status).toBe(200)
  expect(response.headers.get('content-type')).toBe('image/png')
  const image = Buffer.from(await response.arrayBuffer())
  expect(image.subarray(1, 4).toString('latin1')).toBe('PNG')
})

it('gives no card when the deadline of the wanted is now', async () => {
  const deadline = new Date('2026-12-12T22:59:00Z')

  const response = await askForTheCard('7', deadline)

  expect(response.status).toBe(404)
  expect(response.headers.get('content-type')).not.toBe('image/png')
})

it('gives the card until the very last moment of the deadline', async () => {
  const lastMoment = new Date('2026-12-12T22:58:59.999Z')

  const response = await askForTheCard('7', lastMoment)

  expect(response.status).toBe(200)
})

it('gives no card once the deadline has passed', async () => {
  const afterTheDeadline = new Date('2026-12-13T09:00:00Z')

  const response = await askForTheCard('7', afterTheDeadline)

  expect(response.status).toBe(404)
})

it.each([
  'wanted_closed_by_deal',
  'wanted_expired',
  'wanted_closed_by_organizer',
])('gives no card when the API answers %s', async (code) => {
  withTheWantedClosed(code)

  const response = await askForTheCard('7', today)

  expect(response.status).toBe(404)
})

it('gives no card when there is no such wanted', async () => {
  withNoWanted()

  const response = await askForTheCard('7', today)

  expect(response.status).toBe(404)
})

it.each(['0', '-1', '07', '7a', 'siete', '1.5'])(
  'gives no card for the address %s, which is no wanted',
  async (wanted) => {
    const response = await askForTheCard(wanted, today)

    expect(response.status).toBe(404)
  },
)

it('leaves room to spare when the texts are short', async () => {
  const response = await askForTheCard('7', today)

  const rows = rowsOf(Buffer.from(await response.arrayBuffer()))
  const piece = furthestDark(rows, PIECE)
  const city = furthestDark(rows, CITY)
  const day = furthestDark(rows, DAY)

  expect(piece).toBeGreaterThan(900)
  expect(piece).toBeLessThan(1000)
  expect(city).toBeLessThan(700)
  expect(day).toBeLessThan(750)
})

it('makes a long piece smaller until it fits across the card', async () => {
  withTheWanted(
    'Pantalla de bajo para un concierto de punk en la sala grande',
    'Vitoria-Gasteiz',
  )

  const response = await askForTheCard('7', today)

  const rows = rowsOf(Buffer.from(await response.arrayBuffer()))
  const piece = furthestDark(rows, PIECE)
  expect(piece).toBeGreaterThan(1050)
  expect(piece).toBeLessThan(1130)
})

it('keeps the size of a piece that fills the width of the card exactly', async () => {
  withTheWanted('Teclado dos Ampli', 'Vitoria-Gasteiz')

  const response = await askForTheCard('7', today)

  const rows = rowsOf(Buffer.from(await response.arrayBuffer()))
  const piece = furthestDark(rows, PIECE)
  expect(piece).toBeGreaterThan(1115)
})

it('makes a long city smaller until it fits across the card', async () => {
  withTheWanted(
    'Pantalla de bajo',
    'Villanueva de la Serena y todo su partido judicial',
  )

  const response = await askForTheCard('7', today)

  const rows = rowsOf(Buffer.from(await response.arrayBuffer()))
  const city = furthestDark(rows, CITY)
  expect(city).toBeGreaterThan(1050)
  expect(city).toBeLessThan(1130)
})

it('draws no city when the wanted has none', async () => {
  withTheWanted('Pantalla de bajo', null)

  const response = await askForTheCard('7', today)

  const rows = rowsOf(Buffer.from(await response.arrayBuffer()))
  const city = furthestDark(rows, CITY)
  expect(city).toBeNull()
})
