import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { reorderBranches } from '../data-access/branches.repository';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleReorderBranches(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { branches } = body;

    if (!branches || !Array.isArray(branches)) {
      return NextResponse.json(
        { error: 'Se requiere un array de sucursales con id y order' },
        { status: 400 }
      );
    }

    const updatedBranches = await reorderBranches(branches);

    // Emitir eventos de actualización para cada sucursal reordenada
    for (const branch of updatedBranches) {
      emitEvent(SOCKET_EVENTS.UPDATE_BRANCH, { branch });
    }

    return NextResponse.json({ branches: updatedBranches }, { status: 200 });
  } catch (error) {
    console.error('Error al reordenar sucursales:', error);
    return NextResponse.json(
      { error: 'Error al reordenar sucursales' },
      { status: 500 }
    );
  }
}