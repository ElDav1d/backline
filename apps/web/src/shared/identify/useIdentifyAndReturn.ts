import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

// Sends whoever must identify themselves to do it, and brings them back to
// `back`, an address of this web.
export function useIdentifyAndReturn(mustIdentify: boolean, back: string) {
  const router = useRouter()
  useEffect(() => {
    if (!mustIdentify) return
    router.replace(`/sign-in?volver=${encodeURIComponent(back)}`)
  }, [mustIdentify, router, back])
}
