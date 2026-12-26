import { io, type Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from '../../shared/types'

export type GameSocket = Socket<ServerToClientEvents, ClientToServerEvents>

function resolveServerUrl(): string | undefined {
  const envUrl = import.meta.env.VITE_SERVER_URL as string | undefined
  try {
    const params = new URLSearchParams(window.location.search)
    const fromQuery = params.get('server')
    if (fromQuery) {
      localStorage.setItem('open-console:server', fromQuery)
      return fromQuery
    }
    const saved = localStorage.getItem('open-console:server')
    if (saved) return saved
  } catch {
    // ignore
  }
  return envUrl || undefined
}

export function createSocket(): GameSocket {
  const url = resolveServerUrl()
  return io(url || undefined, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 700,
    timeout: 10000,
  })
}
