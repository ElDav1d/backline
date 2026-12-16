// The addresses that carry a secret: the link of the email, and anything with
// a code in it. What is saved to read without a network keeps the whole
// address, so these are never saved.
export function carriesASecret(address: URL): boolean {
  return (
    address.pathname === '/sign-in' ||
    address.searchParams.has('token') ||
    address.searchParams.has('code')
  )
}
