import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { PATHS } from '../model/paths'

// Whoever opens the panel without a session is sent to enter.
export function useEnterWhen(mustEnter: boolean) {
  const router = useRouter()
  useEffect(() => {
    if (mustEnter) router.replace(PATHS.enter)
  }, [mustEnter, router])
}
