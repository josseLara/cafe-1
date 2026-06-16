import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { createTable, findTableByNumber } from '../data-access/tables.repository';
import { createTableSchema } from '../schemas/table.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleCreateTable(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const result = createTableSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const existingTable = await findTableByNumber(result.data.number);
    if (existingTable) {
      return NextResponse.json(
        { error: 'Ya existe una mesa con ese número' },
        { status: 400 }
      );
    }

    const table = await createTable(result.data);
    emitEvent(SOCKET_EVENTS.NEW_TABLE, { table });

    return NextResponse.json({ table }, { status: 201 });
  } catch (error) {
    console.error('Error al crear mesa:', error);
    return NextResponse.json(
      { error: 'Error al crear mesa' },
      { status: 500 }
    );
  }
}