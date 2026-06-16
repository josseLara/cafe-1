'use client'

import Sidebar from '@/components/dashboard/Sidebar';
import { Footer } from '@/components/footer';
import { Navbar } from '@/components/navbar';
import { usePathname } from 'next/navigation';
import React from 'react';

export const GlobalProvider = ({ children }: { children: React.ReactNode }) => {
    const pathname = usePathname();

    // Verificar si estamos en el dashboard
    const isDashboard = pathname?.startsWith('/dashboard');
    
    // Verificar si es ruta de autenticación (sin sidebar ni navbar)
    const isAuthRoute = pathname?.startsWith('/login') || pathname?.startsWith('/register');

    // Para dashboard: mostrar con sidebar
    if (isDashboard) {
        return (
            <div className="flex h-screen overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800">
                <Sidebar />
                <div className="flex-1 overflow-y-auto">
                    {children}
                </div>
            </div>
        );
    }
    // Para páginas de autenticación: solo el contenido (sin navbar, footer, sidebar)
    if (isAuthRoute) {
        return <>{children}</>;
    }
    return (
        <>
            <Navbar />
            {children}
            <Footer />
        </>
    );
};