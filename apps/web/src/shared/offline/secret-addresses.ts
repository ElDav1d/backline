// The addresses that carry a secret: the link of the email, the link of a gig
// sheet, and anything with a code in it. What is saved to read without a network keeps the whole
// address, so these are never saved.
export function carriesASecret(address: URL): boolean {
  return (
    address.pathname === '/sign-in' ||
    (address.pathname.startsWith('/hojas/') &&
      address.pathname !== '/hojas/nueva') ||
    address.searchParams.has('token') ||
    address.searchParams.has('code')
  )
}
