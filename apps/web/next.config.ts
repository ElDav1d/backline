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
  // The version of the errors sent to Sentry: the commit being deployed, which
  // GitHub Actions gives to the build.
  env: { SENTRY_RELEASE: process.env.GITHUB_SHA ?? '' },
  // The source maps of the browser's code, only for the deploy to upload them
  // to Sentry and take them out of what it publishes (deploy.yml).
  productionBrowserSourceMaps: process.env.SENTRY_SOURCE_MAPS === 'true',
  // The address of the sign-in screen carries where to return and, in the
  // email's link, a secret: it travels to no other site, and no other site
  // frames the screen. The address of a gig sheet is its link, a secret too,
  // and the search engines leave the sheet out.
  headers() {
    return Promise.resolve([
      {
        source: '/sign-in',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'none'",
          },
        ],
      },
      {
        source: '/hojas/:link',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'none'",
          },
        ],
      },
    ])
  },
}

export default nextConfig
