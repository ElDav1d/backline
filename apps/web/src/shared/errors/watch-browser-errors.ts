// The uncaught errors of the browser go to Sentry. Its SDK would take the public
// pages past their weight, so it is loaded once the page has loaded, and what
// fails before is kept here until then.

import type { BrowserSettings } from './browser-sentry'

// What is kept while the SDK loads, at most: past it, a page is failing in a
// loop.
const MOST_KEPT = 20

interface Failure {
  error: unknown
  url: string
  handled: string
}

export function watchBrowserErrors(settings: BrowserSettings): () => void {
  const kept: Failure[] = []
  let send: ((failure: Failure) => void) | undefined
  let stopped = false

  const take = (error: unknown, handled: string) => {
    const failure = { error, url: window.location.href, handled }
    if (send) send(failure)
    else if (kept.length < MOST_KEPT) kept.push(failure)
  }
  // Without an error there is nothing to say where it happened: a script of
  // another origin, or a notice of the browser.
  const onError = ({ error }: ErrorEvent) => {
    if (error != null) take(error, 'onerror')
  }
  const onRejection = ({ reason }: PromiseRejectionEvent) => {
    take(reason, 'onunhandledrejection')
  }
  window.addEventListener('error', onError)
  window.addEventListener('unhandledrejection', onRejection)

  const load = async () => {
    const { startBrowserSentry } = await import('./browser-sentry')
    if (stopped) return
    send = startBrowserSentry(settings)
    for (const failure of kept.splice(0)) send(failure)
  }
  // Without a network the SDK may not load: the errors are not sent.
  const loadQuietly = () => void load().catch(() => undefined)
  if (document.readyState === 'complete') loadQuietly()
  else window.addEventListener('load', loadQuietly, { once: true })

  return () => {
    stopped = true
    window.removeEventListener('error', onError)
    window.removeEventListener('unhandledrejection', onRejection)
    window.removeEventListener('load', loadQuietly)
  }
}
