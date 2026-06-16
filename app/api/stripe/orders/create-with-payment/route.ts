import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { stripe } from '@/lib/stripe/stripe'
import { convertUSDtoARS } from '@/lib/converter/currency-converter'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('📦 Body recibido:', body)

    const { customerName, customerPhone, customerEmail, pickupTime, branchId, items, notes } = body

    if (!customerName || !customerPhone || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    if (!branchId) {
      return NextResponse.json(
        { error: 'Debes seleccionar una sucursal para retirar' },
        { status: 400 }
      )
    }

    // Verificar sucursal
    const branch = await prisma.branch.findUnique({
      where: { id: branchId, isActive: true }
    })

    if (!branch) {
      return NextResponse.json(
        { error: 'Sucursal no encontrada' },
        { status: 404 }
      )
    }

    // Obtener tasa de cambio actual
    let exchangeRate = 1
    try {
      const rateData = await convertUSDtoARS(1)
      exchangeRate = rateData.rate
      console.log('💰 Tasa de cambio USD/ARS:', exchangeRate)
    } catch (error) {
      console.error('Error al obtener tasa de cambio:', error)
      exchangeRate = 1300
    }

    // Calcular totales en ARS
    let subtotalARS = 0
    const orderItems = []
    const lineItems = []

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      })

      if (!product) {
        return NextResponse.json(
          { error: `Producto no encontrado: ${item.productId}` },
          { status: 404 }
        )
      }

      // Verificar stock solo si controla inventario
      if (product.trackStock === false && product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}` },
          { status: 400 }
        )
      }

      const itemSubtotalARS = product.price * item.quantity
      subtotalARS += itemSubtotalARS

      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemSubtotalARS,
        notes: item.notes
      })

      // Convertir precio a USD (en centavos)
      const itemPriceUSD = Math.round((product.price / exchangeRate) * 100)

      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.name,
            description: product.description?.substring(0, 100) || '',
            images: product.image ? [product.image] : [],
          },
          unit_amount: itemPriceUSD,
        },
        quantity: item.quantity,
      })

      // Descontar stock solo si controla inventario
      if (product.trackStock === false) {
        await prisma.product.update({
          where: { id: product.id },
          data: { stock: product.stock - item.quantity }
        })
      }
    }

    // Calcular IVA (21%) sobre el subtotal
    const taxARS = subtotalARS * 0.21
    const totalARS = subtotalARS + taxARS

    // Calcular el total en USD (sin redondear por separado)
    const totalUSDCents = Math.round((totalARS / exchangeRate) * 100)
    const totalUSD = totalUSDCents / 100

    console.log(`📊 Totales en ARS:`)
    console.log(`   Subtotal: $${subtotalARS.toFixed(2)}`)
    console.log(`   IVA (21%): $${taxARS.toFixed(2)}`)
    console.log(`   Total: $${totalARS.toFixed(2)}`)
    console.log(`💵 Total en USD: $${totalUSD.toFixed(2)}`)

    // ✅ IMPORTANTE: No es necesario agregar el IVA como ítem separado
    // Stripe calculará automáticamente el total sumando todos los lineItems
    // Simplemente aseguramos que los precios de los productos ya incluyen el IVA
    // O bien, podemos ajustar el precio de los productos para que reflejen el total con IVA

    // Opción recomendada: Ajustar el precio de los productos proporcionalmente con IVA
    // Esto es más transparente para el cliente
    if (taxARS > 0) {
      // Recalcular los precios con IVA incluido
      const totalWithIVA = subtotalARS + taxARS
      const ratio = totalWithIVA / subtotalARS
      
      // Actualizar los lineItems con precios que incluyen IVA
      for (let i = 0; i < lineItems.length; i++) {
        const originalPrice = lineItems[i].price_data.unit_amount
        lineItems[i].price_data.unit_amount = Math.round(originalPrice * ratio)
      }
    }

    // Crear orden (guardamos en ARS)
    const order = await prisma.order.create({
      data: {
        customerName,
        customerPhone,
        pickupTime: pickupTime || new Date().toLocaleTimeString(),
        branchId,
        subtotal: subtotalARS,
        tax: taxARS,
        total: totalARS,
        status: 'PENDING_PAYMENT',
        items: {
          create: orderItems
        }
      },
      include: {
        items: { include: { product: true } },
        branch: true
      }
    })

    console.log('✅ Orden creada:', order.id)

    // Generar email para Stripe
    let customerEmailForStripe: string | undefined = undefined
    
    if (customerEmail && customerEmail.includes('@')) {
      customerEmailForStripe = customerEmail
    } else if (customerPhone) {
      customerEmailForStripe = `${customerPhone.replace(/\D/g, '')}@cliente.temporal`
    } else {
      customerEmailForStripe = `cliente_${order.id.slice(-8)}@temporal.com`
    }

    console.log('📧 Email para Stripe:', customerEmailForStripe)

    // Crear sesión de Stripe Checkout
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: lineItems,
      customer_email: customerEmailForStripe,
      success_url: `${process.env.NEXT_PUBLIC_API_URL_HTTPS || process.env.NEXT_PUBLIC_API_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}&order_id=${order.id}`,
      cancel_url: `${process.env.NEXT_PUBLIC_API_URL_HTTPS || process.env.NEXT_PUBLIC_API_URL}/payment/cancel?order_id=${order.id}`,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber.toString(),
        customerName,
        customerPhone,
        subtotalARS: subtotalARS.toString(),
        taxARS: taxARS.toString(),
        totalARS: totalARS.toString(),
        exchangeRate: exchangeRate.toString(),
      },
    })


    return NextResponse.json({ 
      sessionUrl: session.url,
      orderId: order.id,
      orderNumber: order.orderNumber.toString().padStart(3, '0')
    }, { status: 200 })
  } catch (error) {
    console.error('❌ Error al crear orden con pago:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Error al procesar el pedido' },
      { status: 500 }
    )
  }
}