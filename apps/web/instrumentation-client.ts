// Next.js runs this in the browser before the page becomes interactive.
// Without NEXT_PUBLIC_SENTRY_DSN, which only production has, nothing is
// watched, loaded or sent.

import { watchBrowserErrors } from './src/shared/errors/watch-browser-errors'

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN
if (dsn) watchBrowserErrors({ dsn, release: process.env.SENTRY_RELEASE })
