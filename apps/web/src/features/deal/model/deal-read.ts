import {
  lastUpdatedOf,
  type LastUpdated,
} from '@/shared/last-updated/last-updated'

// What the page of the deal knows of its read.
interface DealRead {
  data: unknown
  isError: boolean
  dataUpdatedAt: number
}

// What the page says of the read: whether the deal could not be read, and from
// when the data shown are.
export interface DealReadShown {
  failed: boolean
  lastUpdated: LastUpdated | null
}

// Without signal, what the device kept shows, with its date; with nothing
// kept, it says it could not load. Whoever has to identify themselves first
// is not told it failed. A read the API refused is not a lack of signal: there
// is signal, and what is missing is the permission.
export function dealReadShownOf(
  read: DealRead,
  withoutSignal: boolean,
  mustIdentify: boolean,
  refused: boolean,
): DealReadShown {
  const hasData = read.data !== undefined
  const lacksSignal = withoutSignal && !refused
  return {
    failed: !hasData && (withoutSignal || read.isError) && !mustIdentify,
    lastUpdated: lastUpdatedShown(hasData, read.dataUpdatedAt, lacksSignal),
  }
}

function lastUpdatedShown(
  hasData: boolean,
  updatedAt: number,
  withoutSignal: boolean,
): LastUpdated | null {
  if (!hasData) return null
  return lastUpdatedOf(updatedAt, withoutSignal)
}
