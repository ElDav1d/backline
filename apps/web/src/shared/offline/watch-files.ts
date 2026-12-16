// The files of `/_next/static/` the page loads, the ones already loaded and
// the ones that arrive later: a font, for one, is asked for once the text is
// painted, after the page has mounted. Each one is handed over once. Returns
// the function that stops watching.
export function watchStaticFiles(onFiles: (urls: string[]) => void) {
  const seen = new Set<string>()
  const observer = new PerformanceObserver((list) => {
    const fresh = list
      .getEntries()
      .map((entry) => entry.name)
      .filter(
        (url) =>
          new URL(url).pathname.startsWith('/_next/static/') && !seen.has(url),
      )
    fresh.forEach((url) => seen.add(url))
    if (fresh.length > 0) onFiles(fresh)
  })
  observer.observe({ type: 'resource', buffered: true })
  return () => {
    observer.disconnect()
  }
}
