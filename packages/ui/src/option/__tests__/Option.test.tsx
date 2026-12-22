// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Option, OptionGroup } from '../Option'
import { pressOption } from './helpers'

afterEach(cleanup)

it('takes its accessible name from its label', () => {
  render(
    <OptionGroup question="¿Quién?">
      <Option
        kind="radio"
        group="who"
        label="La segunda banda"
        checked={false}
        onChoose={vi.fn()}
      />
    </OptionGroup>,
  )

  const option = screen.getByRole('radio', { name: 'La segunda banda' })
  expect(option).toBeTruthy()
})

it('shows whether a radio is chosen', () => {
  render(
    <OptionGroup question="¿Quién?">
      <Option
        kind="radio"
        group="who"
        label="La segunda banda"
        checked
        onChoose={vi.fn()}
      />
    </OptionGroup>,
  )

  const option = screen.getByRole<HTMLInputElement>('radio', {
    name: 'La segunda banda',
  })
  expect(option.checked).toBe(true)
})

it('says that a radio was chosen when it is pressed', async () => {
  const onChoose = vi.fn()
  render(
    <OptionGroup question="¿Quién?">
      <Option
        kind="radio"
        group="who"
        label="La segunda banda"
        checked={false}
        onChoose={onChoose}
      />
    </OptionGroup>,
  )

  await pressOption('radio', 'La segunda banda')

  expect(onChoose).toHaveBeenCalledOnce()
})

it('puts the radios of a group in the same group', () => {
  render(
    <OptionGroup question="¿Quién?">
      <Option
        kind="radio"
        group="who"
        label="Una"
        checked={false}
        onChoose={vi.fn()}
      />
      <Option
        kind="radio"
        group="who"
        label="Otra"
        checked={false}
        onChoose={vi.fn()}
      />
    </OptionGroup>,
  )

  const first = screen.getByRole<HTMLInputElement>('radio', { name: 'Una' })
  const second = screen.getByRole<HTMLInputElement>('radio', { name: 'Otra' })
  expect([first.name, second.name]).toEqual(['who', 'who'])
})

it('shows whether a box is ticked', () => {
  render(
    <OptionGroup question="¿Quién?">
      <Option kind="checkbox" label="Respondo" checked onChange={vi.fn()} />
    </OptionGroup>,
  )

  const option = screen.getByRole<HTMLInputElement>('checkbox', {
    name: 'Respondo',
  })
  expect(option.checked).toBe(true)
})

it('says what a box became when it is pressed', async () => {
  const onChange = vi.fn()
  render(
    <OptionGroup question="¿Quién?">
      <Option
        kind="checkbox"
        label="Respondo"
        checked={false}
        onChange={onChange}
      />
    </OptionGroup>,
  )

  await pressOption('checkbox', 'Respondo')

  expect(onChange.mock.calls).toEqual([[true]])
})

it('says the question of the group to a screen reader', () => {
  render(
    <OptionGroup question="¿Quién pone la segunda?">
      <Option kind="checkbox" label="Respondo" checked onChange={vi.fn()} />
    </OptionGroup>,
  )

  const group = screen.getByRole('group', { name: '¿Quién pone la segunda?' })
  expect(group).toBeTruthy()
})

it('says what is wrong with the group, described under it', () => {
  render(
    <OptionGroup question="¿Quién?" error="Elige una opción.">
      <Option kind="checkbox" label="Respondo" checked onChange={vi.fn()} />
    </OptionGroup>,
  )

  const group = screen.getByRole('group', {
    name: '¿Quién?',
    description: 'Elige una opción.',
  })
  expect(group.getAttribute('aria-invalid')).toBe('true')
})

it('has nothing wrong with the group unless it is told', () => {
  render(
    <OptionGroup question="¿Quién?">
      <Option kind="checkbox" label="Respondo" checked onChange={vi.fn()} />
    </OptionGroup>,
  )

  const group = screen.getByRole('group', { name: '¿Quién?' })
  expect(group.getAttribute('aria-invalid')).toBeNull()
})
