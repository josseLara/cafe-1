import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { createUser, checkEmailExists } from '../data-access/users.repository';
import { createUserSchema } from '../schemas/user.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleCreateUser(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No tienes permisos para realizar esta acción' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const result = createUserSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    // Verificar si el usuario ya existe
    const emailExists = await checkEmailExists(result.data.email);
    if (emailExists) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      );
    }

    const user = await createUser(result.data);

    // Emitir evento de nuevo usuario
    emitEvent(SOCKET_EVENTS.NEW_USER, { user });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    return NextResponse.json(
      { error: 'Error al crear usuario' },
      { status: 500 }
    );
  }
}