import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { texts } from '@/shared/texts/es'
import { WakeApi } from '@/shared/api/WakeApi'
import { OfflineReading } from '@/shared/offline/OfflineReading'
import '@/styles/global.css'

// No `title` here: each screen writes its own, and a second one in the head
// would take its place in the tab at times.
// On an iPhone, the web added to the home screen opens without the bars of the
// browser, as an installed one.
// The icon of the tab follows the theme of the browser. The fixed one goes
// first, for the browsers that do not take an SVG: the others keep the last.
export const metadata: Metadata = {
  appleWebApp: { capable: true, title: texts.brand.name },
  icons: {
    icon: [
      { url: '/tab-icon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/tab-icon.svg', type: 'image/svg+xml' },
    ],
    apple: { url: '/app-icon-180.png', sizes: '180x180' },
  },
}

// The bar of the system takes the background of the screen, `color.surface`, by
// its value: a token cannot be read here.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f6f7' },
    { media: '(prefers-color-scheme: dark)', color: '#16181d' },
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <WakeApi />
        <OfflineReading>{children}</OfflineReading>
      </body>
    </html>
  )
}
