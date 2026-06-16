// app/payment/cancel/page.tsx
'use client'

import { Suspense } from 'react'
import { XCircle, ArrowLeft, Coffee, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'

function CancelContent() {
  return (
    <div className="min-h-screen bg-background text-foreground font-body flex items-center justify-center p-4 pt-20">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <h1 className="font-title text-2xl font-normal text-foreground tracking-wide">Puerta del Sol</h1>
          <div className="w-12 h-px bg-primary mx-auto mt-3" />
        </div>

        <Card className="bg-card border-border rounded-lg text-center">
          <CardContent className="p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 mb-4">
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
            
            <h2 className="font-title text-xl font-normal text-foreground mb-2">
              Pago Cancelado
            </h2>
            
            <p className="text-sm italic text-muted-foreground mb-6">
              El proceso de pago ha sido cancelado. Podés intentarlo nuevamente cuando quieras.
            </p>
            
            <div className="space-y-3">
              <Link href="/carrito">
                <Button className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-title text-[11px] tracking-[0.15em] uppercase py-5 rounded-md">
                  Volver al carrito
                </Button>
              </Link>
              
              <Link href="/menu">
                <Button variant="outline" className="w-full border-border text-muted-foreground hover:text-primary hover:border-primary font-title text-[11px] tracking-[0.15em] uppercase py-5 rounded-md">
                  <ArrowLeft className="mr-2 h-3.5 w-3.5" />
                  Seguir comprando
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <p className="text-[10px] italic text-muted-foreground">
            ¿Problemas con el pago? Contáctanos al <span className="text-primary">11 1234-5678</span>
          </p>
        </div>

        <div className="text-center mt-8">
          <div className="inline-flex items-center gap-2 text-border text-sm tracking-[8px]">
            — ✦ —
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CancelPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background text-foreground font-body flex items-center justify-center pt-20">
        <div className="text-center">
          <Coffee className="h-8 w-8 animate-spin text-primary mx-auto mb-3" />
          <p className="text-sm italic text-muted-foreground">Cargando...</p>
        </div>
      </div>
    }>
      <CancelContent />
    </Suspense>
  )
}