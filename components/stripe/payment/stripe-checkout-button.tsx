'use client'

import { useState } from 'react'
import { useCartStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface StripeCheckoutButtonProps {
  className?: string
  formData: {
    customerName: string
    customerPhone: string
    pickupTime: string
    branchId: string
    notes: string
  }
}

export function StripeCheckoutButton({ className, formData }: StripeCheckoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { items, getTotalPrice } = useCartStore()

  const handlePayment = async () => {
    // Validar que el formulario está completo
    if (!formData.customerName.trim()) {
      toast.error('Por favor ingresa tu nombre')
      return
    }

    if (!formData.customerPhone.trim()) {
      toast.error('Por favor ingresa tu teléfono')
      return
    }

    if (!formData.branchId) {
      toast.error('Por favor selecciona una sucursal')
      return
    }

    if (items.length === 0) {
      toast.error('El carrito está vacío')
      return
    }

    setIsLoading(true)

    try {
      // Preparar los items del pedido
      const orderItems = items.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        notes: item.size ? `Tamaño: ${item.size}` : undefined
      }))

      // Crear orden y sesión de Stripe
      const response = await fetch('/api/stripe/orders/create-with-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formData.customerName,
          customerPhone: formData.customerPhone,
          pickupTime: formData.pickupTime || undefined,
          branchId: formData.branchId,
          items: orderItems,
          notes: formData.notes || undefined
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar el pedido')
      }

      // Redirigir a Stripe Checkout
      window.location.href = data.sessionUrl
    } catch (error: any) {
      console.error('Error:', error)
      toast.error(error.message || 'Error al procesar el pago')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      onClick={handlePayment}
      disabled={isLoading}
      className={className}
      size="lg"
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Procesando...
        </>
      ) : (
        'Pagar con Tarjeta'
      )}
    </Button>
  )
}