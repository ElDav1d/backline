import http from 'node:http'
import net from 'node:net'
import type { AddressInfo } from 'node:net'

// A network that connects and does not answer, as in a basement with one bar.
// It is a proxy the browser goes through: it passes everything until it is
// told to hang, and from then on it takes each connection and answers
// nothing, also on the connections already open.
export interface LieFi {
  server: string
  hang: () => void
  close: () => Promise<void>
}

export async function startLieFi(): Promise<LieFi> {
  let hanging = false
  const sockets = new Set<net.Socket>()
  const proxy = http.createServer((incoming, outgoing) => {
    if (hanging) return
    const upstream = http.request(
      incoming.url ?? '',
      { method: incoming.method, headers: incoming.headers },
      (answer) => {
        outgoing.writeHead(answer.statusCode ?? 502, answer.headers)
        answer.pipe(outgoing)
      },
    )
    upstream.on('error', () => outgoing.destroy())
    incoming.pipe(upstream)
  })
  proxy.on('connection', (socket) => {
    sockets.add(socket)
    socket.on('close', () => sockets.delete(socket))
  })
  // HTTPS goes through a tunnel. Hanging, the bytes stop in both directions.
  proxy.on('connect', (incoming: http.IncomingMessage, client: net.Socket) => {
    if (hanging) return
    const [host = '', port = '443'] = (incoming.url ?? '').split(':')
    const upstream = net.connect(Number(port), host, () => {
      client.write('HTTP/1.1 200 Connection Established\r\n\r\n')
    })
    sockets.add(upstream)
    upstream.on('close', () => sockets.delete(upstream))
    client.on('data', (bytes) => {
      if (!hanging) upstream.write(bytes)
    })
    upstream.on('data', (bytes) => {
      if (!hanging) client.write(bytes)
    })
    client.on('error', () => upstream.destroy())
    upstream.on('error', () => client.destroy())
  })
  await new Promise<void>((resolve) => proxy.listen(0, '127.0.0.1', resolve))
  const { port } = proxy.address() as AddressInfo
  return {
    server: `http://127.0.0.1:${String(port)}`,
    hang: () => {
      hanging = true
    },
    close: async () => {
      sockets.forEach((socket) => socket.destroy())
      await new Promise<void>((resolve) => proxy.close(() => resolve()))
    },
  }
}
