import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { deleteSale, findSaleById, updateProductStock } from '../data-access/sales.repository';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleDeleteSale(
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

    // Devolver stock al eliminar la venta
    for (const item of existingSale.items) {
      await updateProductStock(item.productId, item.quantity, true);
    }

    await deleteSale(id);
    emitEvent(SOCKET_EVENTS.DELETE_SALE, { saleId: id });

    return NextResponse.json(
      { message: 'Venta eliminada correctamente' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al eliminar venta:', error);
    return NextResponse.json(
      { error: 'Error al eliminar la venta' },
      { status: 500 }
    );
  }
}