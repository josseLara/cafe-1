import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';
import { createProduct } from '../data-access/products.repository';
import { createProductSchema } from '../schemas/product.schema';

export async function handleCreateProduct(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    if (authUser.role !== 'ADMIN') return NextResponse.json({ error: 'Permisos insuficientes' }, { status: 403 });

    const body = await request.json();
    const result = createProductSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: 'Datos inválidos', issues: result.error.errors }, { status: 400 });
    }

    const product = await createProduct(result.data);
    emitEvent(SOCKET_EVENTS.NEW_PRODUCT, { product });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error('Error al crear producto:', error);
    return NextResponse.json({ error: 'Error al crear producto' }, { status: 500 });
  }
}