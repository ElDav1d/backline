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
import { CITY, DAY, KNOB, LOGO, PIECE, today } from './mocks'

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

it.each([
  '0',
  '-1',
  '07',
  '7a',
  '7e2',
  'siete',
  '1.5',
  '1000000000000000000000',
])('gives no card for the address %s, which is no wanted', async (wanted) => {
  const response = await askForTheCard(wanted, today)

  expect(response.status).toBe(404)
})

it('gives the card of a wanted whose number has more than one digit', async () => {
  const response = await askForTheCard('12', today)

  expect(response.status).toBe(200)
})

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

it('draws the logo under the texts, with the knob in place of its first «o»', async () => {
  const response = await askForTheCard('7', today)

  const rows = rowsOf(Buffer.from(await response.arrayBuffer()))
  const logo = furthestDark(rows, LOGO)
  const knob = furthestDark(rows, KNOB)
  expect(logo).toBeGreaterThan(480)
  expect(logo).toBeLessThan(490)
  expect(knob).not.toBeNull()
})
