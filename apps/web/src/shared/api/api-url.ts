// Where the API lives, seen from the web's server. The browser never uses it.
export function apiUrl(): string {
  const url = process.env.API_URL
  if (!url) throw new Error('API_URL is not set: the web cannot reach the API')
  return url
}
