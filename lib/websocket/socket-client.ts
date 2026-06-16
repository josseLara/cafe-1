'use client'

import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null
let isConnecting = false

export const SOCKET_EVENTS = {
  // Pedidos
  NEW_ORDER: 'new-order',
  UPDATE_ORDER: 'update-order',
  DELETE_ORDER: 'delete-order',

  // Mesas
  UPDATE_TABLE: 'update-table',
  NEW_TABLE: 'new-table',
  DELETE_TABLE: 'delete-table',

  // Productos
  NEW_PRODUCT: 'new-product',
  UPDATE_PRODUCT: 'update-product',
  DELETE_PRODUCT: 'delete-product',
  UPDATE_STOCK: 'update-stock',
  

  // Ventas
  NEW_SALE: 'new-sale',
  UPDATE_SALE: 'update-sale',
  DELETE_SALE: 'delete-sale',

  // Sucursales
  NEW_BRANCH: 'new-branch',
  UPDATE_BRANCH: 'update-branch',
  DELETE_BRANCH: 'delete-branch',

  // Usuarios
  NEW_USER: 'new-user',
  UPDATE_USER: 'update-user',
  DELETE_USER: 'delete-user',
}

export function getSocket(): Socket | null {
  if (typeof window === 'undefined') return null

  if (!socket && !isConnecting) {
    isConnecting = true

    // CORRECCIÓN: Pasamos la URL base explícita del origen actual 
    // junto con el objeto de opciones para forzar el Path correcto.
    const windowUrl = `${window.location.protocol}//${window.location.host}`

    socket = io(windowUrl, {
      path: '/api/socket',
      addTrailingSlash: false,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      // Priorizamos websocket, pero dejamos polling si hay problemas de proxy local
      transports: ['websocket', 'polling'],
    })

    socket.on('connect', () => {
      console.log('✅ Socket conectado con ID:', socket?.id)
      isConnecting = false
    })

    socket.on('connect_error', (error) => {
      console.error('❌ Error de conexión socket:', error.message)
      isConnecting = false
    })

    socket.on('disconnect', (reason) => {
      console.log('🔌 Socket desconectado:', reason)
      if (reason === 'io server disconnect') {
        // Si el servidor forzó la desconexión, reconectamos manualmente
        socket?.connect()
      }
    })
  }
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
    isConnecting = false
  }
}