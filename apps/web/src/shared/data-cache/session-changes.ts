// When a session last closed on this device, and when somebody last identified
// themselves on it: two times, and nothing of whose they were. They are how an
// open tab, or a page the browser kept whole, finds out that what it holds is
// of a session that is over.
const CLOSED_AT_KEY = 'session-closed-at'
const IDENTIFIED_AT_KEY = 'identified-at'

export interface SessionChanges {
  closedAt: number
  identifiedAt: number
}

// On the server there is no device, so nothing changed.
export function sessionChanges(): SessionChanges {
  if (typeof window === 'undefined') return { closedAt: 0, identifiedAt: 0 }
  return {
    closedAt: Number(localStorage.getItem(CLOSED_AT_KEY)),
    identifiedAt: Number(localStorage.getItem(IDENTIFIED_AT_KEY)),
  }
}

export function sessionChangedAt(): number {
  const { closedAt, identifiedAt } = sessionChanges()
  return Math.max(closedAt, identifiedAt)
}

export function markSessionClosed(): void {
  localStorage.setItem(CLOSED_AT_KEY, String(Date.now()))
}

export function markIdentified(): void {
  localStorage.setItem(IDENTIFIED_AT_KEY, String(Date.now()))
}

// The browser tells the other tabs that the device's storage changed, but not
// the one that changed it: that one is told here, the same way.
export function tellThisTab(): void {
  window.dispatchEvent(new StorageEvent('storage'))
}

// Calls `look` when the session may have changed: another tab, or this one,
// changed it, or the browser gives back a page it had kept, which heard
// nothing meanwhile.
export function onSessionChange(look: () => void): () => void {
  window.addEventListener('storage', look)
  window.addEventListener('pageshow', look)
  return () => {
    window.removeEventListener('storage', look)
    window.removeEventListener('pageshow', look)
  }
}
