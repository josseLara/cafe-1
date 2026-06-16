import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { deleteBranch, findBranchById } from '../data-access/branches.repository';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleDeleteBranch(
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

    await deleteBranch(id);

    // Emitir evento de eliminación de sucursal
    emitEvent(SOCKET_EVENTS.DELETE_BRANCH, { branchId: id });

    return NextResponse.json(
      { message: 'Sucursal eliminada correctamente' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al eliminar sucursal:', error);
    return NextResponse.json(
      { error: 'Error al eliminar sucursal' },
      { status: 500 }
    );
  }
}