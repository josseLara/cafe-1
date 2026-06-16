import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter'

// PATCH: Publicar/Despublicar un producto (solo ADMIN)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const authUser = await getAuthUser(request)
    
    if (!authUser) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No tienes permisos para realizar esta acción' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { published } = body

    const existingProduct = await prisma.product.findUnique({
      where: { id }
    })

    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Producto no encontrado' },
        { status: 404 }
      )
    }

    const product = await prisma.product.update({
      where: { id },
      data: { published: published !== undefined ? published : !existingProduct.published }
    })

    // Emitir evento de actualización de producto (por cambio de estado)
    emitEvent(SOCKET_EVENTS.UPDATE_PRODUCT, { product })

    return NextResponse.json({ 
      product,
      message: product.published ? 'Producto publicado' : 'Producto despublicado'
    }, { status: 200 })
  } catch (error) {
    console.error('Error al cambiar estado:', error)
    return NextResponse.json(
      { error: 'Error al cambiar estado del producto' },
      { status: 500 }
    )
  }
}