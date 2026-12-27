// The errors of the browser come here and leave for Sentry: the browser only
// talks to the web's domain, Sentry sees nobody's address and an ad blocker
// does not stop them. Only what goes to the web's own project is forwarded, and
// with nothing of whoever sent it: not their address nor their cookies.

const ENVELOPE_TYPE = 'application/x-sentry-envelope'

export async function POST(incoming: Request) {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN
  if (!dsn) return new Response(null, { status: 404 })
  const envelope = await incoming.arrayBuffer()
  const project = new URL(dsn)
  if (!isFor(project, envelope)) return new Response(null, { status: 403 })
  // Where the web's own DSN says, never where the envelope says.
  const destination = `${project.protocol}//${project.host}/api${project.pathname}/envelope/?sentry_key=${project.username}&sentry_version=7`
  try {
    // eslint-disable-next-line no-restricted-globals -- this goes to Sentry, not to the API, from the web's server
    const answer = await fetch(destination, {
      method: 'POST',
      headers: { 'content-type': ENVELOPE_TYPE },
      body: envelope,
    })
    return new Response(null, { status: answer.status })
  } catch {
    // Not an error to report: it would come back here.
    return new Response(null, { status: 502 })
  }
}

// An envelope says in its first line, in JSON, the DSN it is for.
function isFor(project: URL, envelope: ArrayBuffer): boolean {
  const [header = ''] = new TextDecoder().decode(envelope).split('\n', 1)
  try {
    const { dsn } = JSON.parse(header) as { dsn: string }
    const asked = new URL(dsn)
    return (
      asked.host === project.host &&
      asked.pathname === project.pathname &&
      asked.username === project.username
    )
  } catch {
    return false
  }
}
