'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSocket, disconnectSocket } from '@/lib/websocket/socket-client';
import { Socket } from 'socket.io-client';

const SocketContext = createContext<Socket | null>(null);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
        // Usamos tu función centralizada que sí tiene el PATH correcto asignado
        const socketInstance = getSocket();

        if (socketInstance) {
            const handleConnect = () => {
                setSocket(socketInstance);
            };

            const handleDisconnect = () => {
                setSocket(null);
            };

            // Escuchar estados
            socketInstance.on('connect', handleConnect);
            socketInstance.on('disconnect', handleDisconnect);

            // Si ya estaba conectado de antes por el hook, actualizar estado
            if (socketInstance.connected) {
                setSocket(socketInstance);
            }
        }

        return () => {
            // Desconectamos limpiamente al desmontar el Provider global
            disconnectSocket();
        };
    }, []);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocketContext = () => useContext(SocketContext);