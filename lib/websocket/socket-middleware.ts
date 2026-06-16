import { createServer } from 'http'
import { Server as SocketServer } from 'socket.io'
import { parse } from 'url'
import next from 'next'

let io: SocketServer | null = null

export function initSocketServer(server: any) {
    if (!io) {
        io = new SocketServer(server, {
            path: '/api/socket',
            addTrailingSlash: false,
            cors: {
                origin: '*',
                methods: ['GET', 'POST'],
            },
        })

        // ASIGNACIÓN CRUCIAL: Guarda la instancia para que socket-emitter.ts pueda leerla
        global.io = io

        io.on('connection', (socket) => {
            console.log('Cliente conectado:', socket.id)

            socket.on('join-room', (room: string) => {
                socket.join(room)
            })

            socket.on('leave-room', (room: string) => {
                socket.leave(room)
            })

            socket.on('disconnect', () => {
                console.log('Cliente desconectado:', socket.id)
            })
        })
    }
    return io
}
export function getIO() {
    return io
}

export const SOCKET_EVENTS = {
    NEW_ORDER: 'new-order',
    UPDATE_ORDER: 'update-order',
    DELETE_ORDER: 'delete-order',
    UPDATE_TABLE: 'update-table',
    NEW_TABLE_ORDER: 'new-table-order',
    UPDATE_PRODUCT: 'update-product',
    UPDATE_STOCK: 'update-stock',
    NEW_SALE: 'new-sale',
    UPDATE_SALE: 'update-sale',
}