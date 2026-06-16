'use client'

import { useState, useEffect, useCallback } from 'react'
import { getSocket, SOCKET_EVENTS } from '@/lib/websocket/socket-client'

type EventCallback = (...args: any[]) => void

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false)
  const socket = getSocket()

  useEffect(() => {
    if (!socket) return

    const onConnect = () => setIsConnected(true)
    const onDisconnect = () => setIsConnected(false)
    const onConnectError = () => setIsConnected(false)

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('connect_error', onConnectError)

    if (socket.connected) setIsConnected(true)

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('connect_error', onConnectError)
    }
  }, [socket])

  const subscribe = useCallback((event: string, callback: EventCallback) => {
    if (!socket) return () => {}
    socket.on(event, callback)
    return () => {
      socket.off(event, callback)
    }
  }, [socket])

  const emit = useCallback((event: string, data?: any) => {
    if (!socket) return
    socket.emit(event, data)
  }, [socket])

  return {
    isConnected,
    subscribe,
    emit,
    events: SOCKET_EVENTS
  }
}