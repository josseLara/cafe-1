import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { SocketProvider } from '@/providers/SocketProvider';
import { GlobalProvider } from '@/providers/GlobalProvider';
import { Geist, Geist_Mono } from 'next/font/google'
import { Toaster } from 'sonner';
import { ToastProvider } from '@/providers/ToastProvider';

export const metadata: Metadata = {
  title: 'RentaFácil - Alquila lo que necesites',
  description: 'Plataforma de alquiler de artículos entre personas. Encuentra sillas, ropa, equipos y más cerca de ti.',
  icons: {
    icon: [
      {
        url: '/favicon.ico',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/favicon.ico',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/favicon.ico',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="bg-background">
      <head>
        <link rel="preconnect" href="https://rentafacil-icj7.onrender.com" />
        <link rel="dns-prefetch" href="https://rentafacil-icj7.onrender.com" />
      </head>
      <body className="font-sans antialiased">
        <ToastProvider />
        <GlobalProvider>
          <SocketProvider>
            {children}
          </SocketProvider>
        </GlobalProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
