'use client'

import { useEffect } from 'react'
import { API_BASE } from './api-base'

// On the free plan the API sleeps after a while without traffic and takes
// about a minute to wake up. Every page asks for it in the background as soon
// as it opens, so that it is awake by the time the person needs it.
export function WakeApi() {
  useEffect(() => {
    // Nobody waits for the answer, and a failure has nothing to tell.
    fetch(`${API_BASE}/health`).catch(() => undefined)
  }, [])
  return null
}
