import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { updateProduct, findProductById } from '../data-access/products.repository';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleTogglePublish(
  request: NextRequest,
  id: string
) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No tienes permisos para realizar esta acción' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { published } = body;

    const existingProduct = await findProductById(id);
    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Producto no encontrado' },
        { status: 404 }
      );
    }

    const product = await updateProduct(id, {
      published: published !== undefined ? published : !existingProduct.published
    });

    emitEvent(SOCKET_EVENTS.UPDATE_PRODUCT, { product });

    return NextResponse.json({ 
      product,
      message: product.published ? 'Producto publicado' : 'Producto despublicado'
    }, { status: 200 });
  } catch (error) {
    console.error('Error al cambiar estado:', error);
    return NextResponse.json(
      { error: 'Error al cambiar estado del producto' },
      { status: 500 }
    );
  }
}