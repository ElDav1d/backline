// The addresses that carry a secret: the link of the email, and anything with
// a code in it. What is saved to read without a network keeps the whole
// address, so these are never saved.
//
// The address of a gig sheet is its link, and it is saved: the sheet, its day
// and its load list have to be read without signal. The link is on the device
// already, in the data cache and in who the person said they were, and closing
// a session forgets the pages with them.
export function carriesASecret(address: URL): boolean {
  return (
    address.pathname === '/sign-in' ||
    address.searchParams.has('token') ||
    address.searchParams.has('code')
  )
}
