import { useEffect, useState } from 'react'

// How long the person waits before the screen says it is taking longer than
// usual. The sheet of the screen leaves "a few seconds" open: this is the
// provisional value, to be decided in the ticket.
export const SLOW_AFTER_MS = 5000

export function useSlowWait(waiting: boolean): boolean {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!waiting) {
      setSlow(false)
      return
    }
    const timer = setTimeout(() => {
      setSlow(true)
    }, SLOW_AFTER_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [waiting])
  return slow
}
