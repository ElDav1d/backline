import type { NextConfig } from 'next'
import { API_BASE } from './src/shared/api/api-base'
import { apiUrl } from './src/shared/api/api-url'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // `next dev` would write its own AGENTS.md here. What an agent reads lives
  // in docs/agents/, and versions change only through a ticket.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The browser only talks to the web's domain, so the session cookie is
  // first party. The web forwards the calls to the API.
  rewrites() {
    return Promise.resolve([
      { source: `${API_BASE}/:path*`, destination: `${apiUrl()}/:path*` },
    ])
  },
}

export default nextConfig
