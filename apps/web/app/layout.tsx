import type { ReactNode } from 'react'
import { WakeApi } from '@/shared/api/WakeApi'
import '@/styles/global.css'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <WakeApi />
        {children}
      </body>
    </html>
  )
}
