import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { deleteOrder, findOrderById, updateProductStock } from '../data-access/orders.repository';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleDeleteOrder(
  request: NextRequest,
  id: string
) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const existingOrder = await findOrderById(id);
    if (!existingOrder) {
      return NextResponse.json(
        { error: 'Pedido no encontrado' },
        { status: 404 }
      );
    }

    // Restaurar stock de los productos si el pedido no está completado o cancelado
    if (existingOrder.status !== 'COMPLETED' && existingOrder.status !== 'CANCELLED') {
      for (const item of existingOrder.items) {
        const product = item.product;
        if (product.trackStock) {
          await updateProductStock(item.productId, item.quantity, false);
        }
      }
    }

    await deleteOrder(id);
    emitEvent(SOCKET_EVENTS.DELETE_ORDER, { orderId: id });

    return NextResponse.json(
      { message: 'Pedido eliminado correctamente' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al eliminar pedido:', error);
    return NextResponse.json(
      { error: 'Error al eliminar pedido' },
      { status: 500 }
    );
  }
}