// Sentry's SDK for the browser, loaded apart (watch-browser-errors.ts).

import {
  breadcrumbsIntegration,
  captureException,
  dedupeIntegration,
  init,
  linkedErrorsIntegration,
  withScope,
  type BrowserOptions,
} from '@sentry/browser'
import { ERRORS_PATH } from './errors-path'
import { scrubReport } from './scrub-report'

export interface BrowserSettings {
  dsn: string
  release: string | undefined
  // A test gives one that sends nothing.
  transport?: BrowserOptions['transport']
}

export function startBrowserSentry({
  dsn,
  release,
  transport,
}: BrowserSettings) {
  init({
    dsn,
    release,
    environment: 'production',
    // The browser only talks to the web's domain.
    tunnel: ERRORS_PATH,
    transport,
    // Errors only: no tracing nor recording of the session is added, and the
    // errors are taken by watch-browser-errors.ts, from before this loads.
    defaultIntegrations: false,
    integrations: [
      breadcrumbsIntegration({ dom: false, sentry: false }),
      dedupeIntegration(),
      linkedErrorsIntegration(),
    ],
    sendClientReports: false,
    dataCollection: { userInfo: false },
    beforeSend: scrubReport,
  })
  return ({
    error,
    url,
    handled,
  }: {
    error: unknown
    url: string
    handled: string
  }) => {
    withScope((scope) => {
      // eslint-disable-next-line backline/vocabulary -- the field Sentry reads: the HTTP request
      scope.addEventProcessor((report) => ({ ...report, request: { url } }))
      captureException(error, {
        mechanism: { type: handled, handled: false },
      })
    })
  }
}
