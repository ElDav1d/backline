// The uncaught errors of the server of the web go to Sentry.

import {
  captureException,
  flush,
  initWithoutDefaultIntegrations,
  linkedErrorsIntegration,
  withScope,
  type NodeOptions,
} from '@sentry/node'
import { scrubReport } from './scrub-report'

// How long a request that failed may wait for its report to leave: where the
// web runs, a function may stop once it has answered.
const FLUSH_MILLISECONDS = 2000

export interface ServerSettings {
  dsn: string
  release: string | undefined
  // A test gives one that sends nothing.
  transport?: NodeOptions['transport']
}

export function startServerSentry({
  dsn,
  release,
  transport,
}: ServerSettings): void {
  initWithoutDefaultIntegrations({
    dsn,
    release,
    environment: 'production',
    transport,
    // Errors only: no integration reads the requests or the logs, and there is
    // no sample rate, so there are no traces.
    integrations: [linkedErrorsIntegration()],
    sendClientReports: false,
    includeServerName: false,
    enableRuntimeChannelInjection: false,
    spotlight: false,
    dataCollection: { userInfo: false },
    beforeSend: scrubReport,
  })
}

// `route` is the address as the code writes it, `/hojas/[link]`: the one that
// was asked carries the link.
export async function reportServerError(
  error: unknown,
  method: string,
  route: string,
): Promise<void> {
  withScope((scope) => {
    scope.addEventProcessor((report) => ({
      ...report,
      // eslint-disable-next-line backline/vocabulary -- the field Sentry reads: the HTTP request
      request: { url: route, method },
    }))
    captureException(error, {
      mechanism: { type: 'onRequestError', handled: false },
    })
  })
  await flush(FLUSH_MILLISECONDS)
}
