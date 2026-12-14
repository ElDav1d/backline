import { NextResponse, type NextRequest } from 'next/server'
import { API_BASE } from './api-base'
import { apiUrl } from './api-url'

// The API believes this address only with the secret that the web and the API
// share. Without it, the API counts the address that reaches it: the proxy's.
const CLIENT_IP_HEADER = 'x-web-client-ip'
const PROXY_SECRET_HEADER = 'x-web-proxy-secret'

// The browser only talks to the web's domain, so the session cookie is first
// party. The web forwards its calls to the API, and says for whom.
export function forwardToApi(request: NextRequest): NextResponse {
  const path = request.nextUrl.pathname.slice(API_BASE.length)
  const destination = new URL(`${apiUrl()}${path}${request.nextUrl.search}`)

  const headers = new Headers(request.headers)
  headers.delete(CLIENT_IP_HEADER)
  headers.delete(PROXY_SECRET_HEADER)
  const address = clientAddress(request)
  const secret = process.env.WEB_PROXY_SECRET
  if (address && secret) {
    headers.set(CLIENT_IP_HEADER, address)
    headers.set(PROXY_SECRET_HEADER, secret)
  }

  return NextResponse.rewrite(destination, { request: { headers } })
}

// Vercel's proxy writes here the address it sees the browser at, as its own
// `ipAddress()` of @vercel/functions reads it, over whatever the browser
// sent. Only there can it be trusted: anywhere else, anyone can write it.
function clientAddress(request: NextRequest): string | undefined {
  return request.headers.get('x-real-ip') ?? undefined
}
