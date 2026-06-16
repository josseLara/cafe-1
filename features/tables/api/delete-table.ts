import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { deleteTable, findTableById } from '../data-access/tables.repository';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleDeleteTable(
  request: NextRequest,
  id: string
) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const table = await findTableById(id);

    if (!table) {
      return NextResponse.json(
        { error: 'Mesa no encontrada' },
        { status: 404 }
      );
    }

    if (table.orders && table.orders.length > 0) {
      return NextResponse.json(
        { error: 'No se puede eliminar una mesa con pedidos activos' },
        { status: 400 }
      );
    }

    await deleteTable(id);
    emitEvent(SOCKET_EVENTS.DELETE_TABLE, { tableId: id });

    return NextResponse.json(
      { message: 'Mesa eliminada correctamente' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al eliminar mesa:', error);
    return NextResponse.json(
      { error: 'Error al eliminar mesa' },
      { status: 500 }
    );
  }
}