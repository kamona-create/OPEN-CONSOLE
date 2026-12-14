import { io, type Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from '../../shared/types'

export type GameSocket = Socket<ServerToClientEvents, ClientToServerEvents>

export function createSocket(): GameSocket {
  const url = import.meta.env.VITE_SERVER_URL as string | undefined
  return io(url || undefined, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 700,
    timeout: 10000,
  })
}
