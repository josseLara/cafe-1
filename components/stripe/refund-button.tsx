// components/stripe/refund-button.tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, CheckCircle, Loader2, RefreshCw } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useStripeService } from '@/hooks/useStripe'

interface RefundButtonProps {
  paymentIntentId: string
  amount?: number
  onSuccess?: () => void
  children?: React.ReactNode
}

export function RefundButton({ paymentIntentId, amount, onSuccess, children }: RefundButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { refundPayment } = useStripeService()

  const handleRefund = async () => {
    setLoading(true)
    setError(null)
    
    try {
      await refundPayment(paymentIntentId, amount)
      setSuccess(true)
      onSuccess?.()
      setTimeout(() => {
        setIsOpen(false)
        setSuccess(false)
      }, 2000)
    } catch (err: any) {
      setError(err.message || 'Error al procesar el reembolso')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="text-destructive border-destructive/20 hover:bg-destructive/10"
      >
        {children || <RefreshCw className="h-4 w-4 mr-2" />}
        Reembolsar
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Reembolso</DialogTitle>
            <DialogDescription>
              {amount 
                ? `¿Estás seguro de que deseas reembolsar $${amount}?`
                : '¿Estás seguro de que deseas reembolsar el monto total?'
              }
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>

          {success ? (
            <div className="flex flex-col items-center py-6 text-green-600">
              <CheckCircle className="h-12 w-12 mb-2" />
              <p className="font-semibold">¡Reembolso procesado exitosamente!</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="bg-destructive/10 text-destructive p-3 rounded-lg flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsOpen(false)} disabled={loading}>
                  Cancelar
                </Button>
                <Button onClick={handleRefund} disabled={loading} variant="destructive">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Confirmar Reembolso
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}