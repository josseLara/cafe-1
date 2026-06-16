import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { updateSale, findSaleById, updateProductStock } from '../data-access/sales.repository';
import { updateSaleSchema } from '../schemas/sale.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleUpdateSale(
  request: NextRequest,
  id: string
) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const existingSale = await findSaleById(id);
    if (!existingSale) {
      return NextResponse.json(
        { error: 'Venta no encontrada' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const result = updateSaleSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    // Si se cancela la venta, devolver stock
    if (result.data.status === 'CANCELLED' && existingSale.status !== 'CANCELLED') {
      for (const item of existingSale.items) {
        await updateProductStock(item.productId, item.quantity, true);
      }
    }

    const sale = await updateSale(id, result.data);
    emitEvent(SOCKET_EVENTS.UPDATE_SALE, { sale });

    return NextResponse.json({ sale }, { status: 200 });
  } catch (error) {
    console.error('Error al actualizar venta:', error);
    return NextResponse.json(
      { error: 'Error al actualizar la venta' },
      { status: 500 }
    );
  }
}