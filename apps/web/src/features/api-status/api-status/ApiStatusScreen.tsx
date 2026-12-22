'use client'

import { texts } from '@/shared/texts/es'
import { useHealth } from '../data/health'
import { apiStatusOf } from '../model/api-status'
import { ApiStatusView } from '../views/ApiStatusView'

export function ApiStatusScreen() {
  const { data } = useHealth()
  return (
    <ApiStatusView
      status={apiStatusOf(data)}
      link={{ href: '/ejemplo', label: texts.apiStatus.toPublicPage }}
    />
  )
}
