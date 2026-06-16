import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { updateTable, findTableById } from '../data-access/tables.repository';
import { updateTableSchema } from '../schemas/table.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleUpdateTable(
  request: NextRequest,
  id: string
) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const existingTable = await findTableById(id);
    if (!existingTable) {
      return NextResponse.json(
        { error: 'Mesa no encontrada' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const result = updateTableSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const table = await updateTable(id, result.data);
    emitEvent(SOCKET_EVENTS.UPDATE_TABLE, { table });

    return NextResponse.json({ table }, { status: 200 });
  } catch (error) {
    console.error('Error al actualizar mesa:', error);
    return NextResponse.json(
      { error: 'Error al actualizar mesa' },
      { status: 500 }
    );
  }
}