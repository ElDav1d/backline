import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { texts } from '@/shared/texts/es'
import { WakeApi } from '@/shared/api/WakeApi'
import { OfflineReading } from '@/shared/offline/OfflineReading'
import '@/styles/global.css'

// On an iPhone, the web added to the home screen opens without the bars of the
// browser, as an installed one.
export const metadata: Metadata = {
  title: texts.brand.name,
  appleWebApp: { capable: true, title: texts.brand.name },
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
