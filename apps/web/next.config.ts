import type { NextConfig } from 'next'

// The calls of the browser to the API go through proxy.ts.
const nextConfig: NextConfig = {
  // The components UI are TypeScript and CSS of the workspace package.
  transpilePackages: ['ui'],
  cacheComponents: true,
  partialPrefetching: true,
  // `next dev` would write its own AGENTS.md here. What an agent reads lives
  // in docs/agents/, and versions change only through a ticket.
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
