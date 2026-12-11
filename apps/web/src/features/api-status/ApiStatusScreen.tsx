'use client'

import { useHealth } from './data/health'
import { apiStatusOf } from './model/api-status'
import { ApiStatusView } from './views/ApiStatusView'

export function ApiStatusScreen() {
  const { data } = useHealth()
  return <ApiStatusView status={apiStatusOf(data)} />
}
