import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { DECLARED_IDENTITY_KEY_PREFIX } from '@/shared/data-cache/data-cache-key'
import { useWhenIdentified } from '@/shared/data-cache/useWhenIdentified'
import type { Identity } from '../model/identity'

// Who the person said they were in the gig sheet of `link`, kept on the
// device: nobody identifies themselves, so this is all that is known of them.
function key(link: string): string {
  return `${DECLARED_IDENTITY_KEY_PREFIX}${link}`
}

export function rememberIdentity(link: string, identity: Identity): void {
  localStorage.setItem(key(link), JSON.stringify(identity))
}

function savedIdentity(link: string): string | null {
  return localStorage.getItem(key(link))
}

function identityOfSaved(saved: string | null): Identity | null {
  if (saved === null) return null
  try {
    return JSON.parse(saved) as Identity
  } catch {
    return null
  }
}

export function recallIdentity(link: string): Identity | null {
  return identityOfSaved(savedIdentity(link))
}

// Who the person said they were, read each time the screen is shown: Next.js
// keeps the screen it leaves, so what they said meanwhile must be read again.
// So it is when somebody identifies themselves, which deletes it. Whoever has
// not said it is sent to say it before anything.
export function useIdentity(link: string): Identity | null {
  const router = useRouter()
  const [saved, setSaved] = useState(() => savedIdentity(link))
  const readAgain = () => {
    const found = savedIdentity(link)
    if (identityOfSaved(found) === null) router.replace(`/hojas/${link}/quien`)
    setSaved(found)
  }
  useEffect(readAgain, [link, router])
  useWhenIdentified(readAgain)
  return identityOfSaved(saved)
}
