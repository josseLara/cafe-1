import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { createBranch } from '../data-access/branches.repository';
import { createBranchSchema } from '../schemas/branch.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleCreateBranch(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = createBranchSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const branch = await createBranch(result.data);

    // Emitir evento de nueva sucursal
    emitEvent(SOCKET_EVENTS.NEW_BRANCH, { branch });

    return NextResponse.json({ branch }, { status: 201 });
  } catch (error) {
    console.error('Error al crear sucursal:', error);
    return NextResponse.json(
      { error: 'Error al crear sucursal' },
      { status: 500 }
    );
  }
}