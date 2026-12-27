// Next.js runs this on the server: `register` once, when it starts, and
// `onRequestError` for each error it does not catch. Without
// NEXT_PUBLIC_SENTRY_DSN, which only production has, nothing is sent.

import type { Instrumentation } from 'next'

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN

export async function register(): Promise<void> {
  if (!dsn || process.env.NEXT_RUNTIME !== 'nodejs') return
  const { startServerSentry } =
    await import('./src/shared/errors/server-sentry')
  startServerSentry({ dsn, release: process.env.SENTRY_RELEASE })
}

// eslint-disable-next-line backline/vocabulary -- the name Next.js looks for
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  asked,
  context,
) => {
  if (!dsn || process.env.NEXT_RUNTIME !== 'nodejs') return
  const { reportServerError } =
    await import('./src/shared/errors/server-sentry')
  await reportServerError(error, asked.method, context.routePath)
}
