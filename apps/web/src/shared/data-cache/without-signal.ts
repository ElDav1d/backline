import type { UseQueryResult } from '@tanstack/react-query'

// A read that waits for the signal to come back, or that failed and is not
// being read again, is read without signal: what shows is what the device
// kept, if it kept anything. While it is read again, what shows is what was
// kept until the new data arrive.
export function isWithoutSignal(read: UseQueryResult): boolean {
  if (read.fetchStatus === 'paused') return true
  return read.isError && read.fetchStatus === 'idle'
}
