import { Server as SocketServer } from 'socket.io'

declare global {
  var io: SocketServer | undefined
}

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

export function emitEvent(event: string, data: any) {
  if (global.io) {
    global.io.emit(event, data)
    console.log(`📡 Evento emitido: ${event}`)
  } else {
    console.warn(`⚠️ Socket no inicializado, no se pudo emitir: ${event}`)
  }
}

export function emitToRoom(room: string, event: string, data: any) {
  if (global.io) {
    global.io.to(room).emit(event, data)
  }
}