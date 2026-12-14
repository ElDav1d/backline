import { forwardToApi } from './src/shared/api/forward-to-api'

export const proxy = forwardToApi

// Only the browser's calls to the API, under API_BASE. A matcher has to be
// written out here: Next.js reads it without running the file.
export const config = {
  matcher: '/api/:path*',
}
