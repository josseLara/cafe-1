import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { updateBranch, findBranchById } from '../data-access/branches.repository';
import { updateBranchSchema } from '../schemas/branch.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleUpdateBranch(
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

    const existingBranch = await findBranchById(id);
    if (!existingBranch) {
      return NextResponse.json(
        { error: 'Sucursal no encontrada' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const result = updateBranchSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const branch = await updateBranch(id, result.data);

    // Emitir evento de actualización de sucursal
    emitEvent(SOCKET_EVENTS.UPDATE_BRANCH, { branch });

    return NextResponse.json({ branch }, { status: 200 });
  } catch (error) {
    console.error('Error al actualizar sucursal:', error);
    return NextResponse.json(
      { error: 'Error al actualizar sucursal' },
      { status: 500 }
    );
  }
}