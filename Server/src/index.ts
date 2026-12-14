import { createServer } from 'node:http'
import { Server } from 'socket.io'
import type { ClientToServerEvents, ServerToClientEvents } from '../../shared/types.ts'
import { attachRoomManager } from './roomManager.ts'

const PORT = Number(process.env.PORT ?? 3001)
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? true

const httpServer = createServer((_, res) => {
  res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify({ ok: true, name: 'open-console-server' }))
})

const io = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>>(
  httpServer,
  {
    cors: {
      origin: CLIENT_ORIGIN,
      methods: ['GET', 'POST'],
    },
  },
)

attachRoomManager(io)

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`open-console server listening on http://0.0.0.0:${PORT}`)
})
