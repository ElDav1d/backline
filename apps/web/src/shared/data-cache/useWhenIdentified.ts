import { useLayoutEffect, useRef, useState } from 'react'
import { onSessionChange, sessionChanges } from './session-changes'

// Calls `forget` when somebody identifies themselves, in this tab or in
// another: what the component holds in memory may be of whoever used the
// browser before. Next.js may bring back a screen it had hidden meanwhile, so
// it is looked at each time it comes to the front, before painting.
export function useWhenIdentified(forget: () => void): void {
  const [opened] = useState(sessionChanges)
  const identifiedAt = useRef(opened.identifiedAt)
  useLayoutEffect(() => {
    function look() {
      const now = sessionChanges().identifiedAt
      if (now === identifiedAt.current) return
      identifiedAt.current = now
      forget()
    }
    look()
    return onSessionChange(look)
  }, [forget])
}
