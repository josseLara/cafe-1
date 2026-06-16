import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { stripe } from '@/lib/stripe/stripe'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json(
      { error: 'No signature provided' },
      { status: 400 }
    )
  }

  let event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err: any) {
    console.error(`Webhook Error: ${err.message}`)
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 }
    )
  }

  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object
      const orderId = session.metadata?.orderId
      const orderNumber = session.metadata?.orderNumber

      if (orderId) {
        // Actualizar la orden a CONFIRMADA después del pago exitoso
        await prisma.order.update({
          where: { id: orderId },
          data: { 
            status: 'CONFIRMED',
            // Generar código QR
            qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(JSON.stringify({ orderId, orderNumber }))}`
          }
        })

        // Descontar stock de productos
        const order = await prisma.order.findUnique({
          where: { id: orderId },
          include: { items: true }
        })

        if (order) {
          for (const item of order.items) {
            const product = await prisma.product.findUnique({
              where: { id: item.productId }
            })
            if (product?.trackStock) {
              await prisma.product.update({
                where: { id: item.productId },
                data: { stock: product.stock - item.quantity }
              })
            }
          }
        }

        console.log(`Pago completado para orden #${orderNumber} (${orderId})`)
      }
      break

    case 'checkout.session.expired':
      const expiredSession = event.data.object
      const expiredOrderId = expiredSession.metadata?.orderId
      
      if (expiredOrderId) {
        // Cancelar la orden si el pago expiró
        await prisma.order.update({
          where: { id: expiredOrderId },
          data: { status: 'CANCELLED' }
        })
        console.log(`⏰ Pago expirado para orden ${expiredOrderId}`)
      }
      break
  }

  return NextResponse.json({ received: true }, { status: 200 })
}