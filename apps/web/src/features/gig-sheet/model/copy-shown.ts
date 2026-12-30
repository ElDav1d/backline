// What the screen that copies the sheet knows of its read.
interface SheetToCopyRead {
  data: { actions: readonly string[] } | undefined
  isFetching: boolean
}

// What shows in place of the form, or `null` when the form does.
export type CopyUnavailable = 'loading' | 'failed' | 'refused'

function givesTheCopy({ data }: SheetToCopyRead): boolean {
  return data !== undefined && data.actions.includes('copy_gig_sheet')
}

// Whether the sheet arrived without the action that copies it. What was read
// before is no refusal: it may be from before the person identified themselves,
// so it waits for the sheet that is being read.
export function copyRefusedOf(
  read: SheetToCopyRead,
  withoutSignal: boolean,
): boolean {
  if (read.data === undefined || read.isFetching || withoutSignal) return false
  return !givesTheCopy(read)
}

// Whether the person is back from identifying themselves and may copy it: the
// mark of the trip is no longer needed.
export function copyTripEndedOf(
  read: SheetToCopyRead,
  comesIdentified: boolean,
): boolean {
  return comesIdentified && !read.isFetching && givesTheCopy(read)
}

export function copyUnavailableOf(
  read: SheetToCopyRead,
  withoutSignal: boolean,
  comesIdentified: boolean,
): CopyUnavailable | null {
  if (copyRefusedOf(read, withoutSignal)) {
    // The first time they are sent to identify themselves.
    if (comesIdentified) return 'refused'
    return 'loading'
  }
  // Back from the trip, the form waits for the sheet that is being read, which
  // may still refuse them.
  const readAgain = comesIdentified && read.isFetching
  if (givesTheCopy(read) && !readAgain) return null
  if (withoutSignal) return 'failed'
  return 'loading'
}
