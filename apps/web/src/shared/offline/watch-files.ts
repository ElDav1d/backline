import { carriesASecret } from './secret-addresses'

// The files of `/_next/static/` the page loads, the ones already loaded and
// the ones that arrive later: a font, for one, is asked for once the text is
// painted, after the page has mounted. Each one is handed over once. Returns
// the function that stops watching.
export function watchStaticFiles(onFiles: (urls: string[]) => void) {
  return watchLoaded(
    (url) => url.pathname.startsWith('/_next/static/'),
    onFiles,
  )
}

// What Next.js asks for, once the page is open, of the rest of that same page:
// the address of the page with `_rsc`. A page whose address carries a datum,
// as that of a gig sheet, arrives without it and cannot be painted until this
// arrives. Each one is handed over once.
export function watchPagePayload(
  page: URL,
  onPayloads: (urls: string[]) => void,
) {
  return watchLoaded(
    (url) =>
      url.pathname === page.pathname &&
      url.searchParams.has('_rsc') &&
      !carriesASecret(url),
    onPayloads,
  )
}

function watchLoaded(
  isWanted: (url: URL) => boolean,
  onLoaded: (urls: string[]) => void,
) {
  const seen = new Set<string>()
  const observer = new PerformanceObserver((list) => {
    const fresh = list
      .getEntries()
      .map((entry) => entry.name)
      .filter((url) => isWanted(new URL(url)) && !seen.has(url))
    fresh.forEach((url) => seen.add(url))
    if (fresh.length > 0) onLoaded(fresh)
  })
  observer.observe({ type: 'resource', buffered: true })
  return () => {
    observer.disconnect()
  }
}
