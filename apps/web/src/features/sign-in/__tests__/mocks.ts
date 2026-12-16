import type { components } from '@/shared/api/schema'

type ErrorResponse = components['schemas']['ErrorResponse']
type WrongCodeResponse = components['schemas']['WrongCodeResponse']

export const emailMock = 'ana@correo.es'
export const codeMock = '482015'

export const wrongCodeMock = {
  code: 'wrong_code',
  attempts_left: 4,
} satisfies WrongCodeResponse

export const codeExpiredMock = {
  code: 'code_expired',
} satisfies ErrorResponse

export const linkExpiredMock = {
  code: 'link_expired',
} satisfies ErrorResponse
