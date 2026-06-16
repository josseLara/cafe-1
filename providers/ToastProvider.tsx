'use client'

import { Toaster } from 'sonner'

export function ToastProvider() {
    return (
        <Toaster
            position="bottom-right"
            richColors
            closeButton={true}
            gap={8}
            toastOptions={{
                duration: 4000,
                classNames: {
                    toast: 'toast-root',
                    title: 'toast-title',
                    description: 'toast-description',
                    closeButton: 'toast-close',
                    icon: 'toast-icon',
                },
                style: {
                    background: 'rgba(15, 17, 21, 0.92)',
                    backdropFilter: 'blur(16px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                    color: '#e8eaed',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '14px',
                    padding: '12px 16px',
                    fontSize: '13.5px',
                    fontFamily: '"Geist", "Inter", system-ui, sans-serif',
                    letterSpacing: '-0.01em',
                    boxShadow: `
                        0 0 0 1px rgba(255,255,255,0.04) inset,
                        0 4px 6px -1px rgba(0, 0, 0, 0.4),
                        0 10px 32px -4px rgba(0, 0, 0, 0.5),
                        0 0 80px -20px rgba(99, 102, 241, 0.15)
                    `,
                    minWidth: '300px',
                    maxWidth: '380px',
                },
            }}
        />
    )
}