import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { updateOrder, findOrderById } from '../data-access/orders.repository';
import { updateOrderSchema } from '../schemas/order.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleUpdateOrder(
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

    const body = await request.json();
    const result = updateOrderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const order = await updateOrder(id, result.data);

    // Formatear número de pedido para la respuesta
    const formattedOrder = {
      ...order,
      orderNumber: order.orderNumber.toString().padStart(3, '0')
    };

    // Emitir evento de actualización
    emitEvent(SOCKET_EVENTS.UPDATE_ORDER, { order: formattedOrder });

    return NextResponse.json({ order: formattedOrder }, { status: 200 });
  } catch (error) {
    console.error('Error al actualizar pedido:', error);
    return NextResponse.json(
      { error: 'Error al actualizar pedido' },
      { status: 500 }
    );
  }
}