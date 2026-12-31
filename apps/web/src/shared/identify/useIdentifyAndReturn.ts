import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

// Sends whoever must identify themselves to do it, and brings them back to
// `back`, an address of this web. PROTOTYPE (#563): with `instead`, it sends
// them to that address, the cover, and not to identify themselves.
export function useIdentifyAndReturn(
  mustIdentify: boolean,
  back: string,
  instead: string | null = null,
) {
  const router = useRouter()
  useEffect(() => {
    if (!mustIdentify) return
    if (instead !== null) {
      router.replace(instead)
      return
    }
    router.replace(`/sign-in?volver=${encodeURIComponent(back)}`)
  }, [mustIdentify, router, back, instead])
}
