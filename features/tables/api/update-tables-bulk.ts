import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { updateTable } from '../data-access/tables.repository';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleUpdateTablesBulk(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { tables } = body;

    if (!tables || !Array.isArray(tables)) {
      return NextResponse.json(
        { error: 'Se requiere un array de mesas' },
        { status: 400 }
      );
    }

    const updates = [];
    for (const table of tables) {
      if (!table.id || table.number === undefined || table.area === undefined) {
        return NextResponse.json(
          { error: 'Cada mesa debe tener id, number y area' },
          { status: 400 }
        );
      }
      
      const updated = await updateTable(table.id, { number: table.number, area: table.area });
      updates.push(updated);
    }

    emitEvent(SOCKET_EVENTS.UPDATE_TABLE, { tables: updates });

    return NextResponse.json({ tables: updates }, { status: 200 });
  } catch (error) {
    console.error('Error al actualizar mesas:', error);
    return NextResponse.json(
      { error: 'Error al actualizar mesas' },
      { status: 500 }
    );
  }
}