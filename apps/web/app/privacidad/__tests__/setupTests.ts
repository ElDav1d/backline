import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// The page asks for nothing and reads nothing of the address.
afterEach(() => {
  cleanup()
})
