import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { updateUser, findUserById, checkEmailExists } from '../data-access/users.repository';
import { updateUserSchema } from '../schemas/user.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleUpdateUser(
  request: NextRequest,
  id: string
) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Solo ADMIN o el mismo usuario puede editar
    if (authUser.role !== 'ADMIN' && authUser.userId !== id) {
      return NextResponse.json(
        { error: 'No tienes permisos para editar este usuario' },
        { status: 403 }
      );
    }

    const existingUser = await findUserById(id);
    if (!existingUser) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const result = updateUserSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    // Si cambia el email, verificar que no esté en uso
    if (result.data.email && result.data.email !== existingUser.email) {
      const emailExists = await checkEmailExists(result.data.email, id);
      if (emailExists) {
        return NextResponse.json(
          { error: 'El email ya está en uso' },
          { status: 400 }
        );
      }
    }

    // Solo ADMIN puede cambiar el rol
    let updateData = { ...result.data };
    if (authUser.role !== 'ADMIN' && result.data.role) {
      delete updateData.role;
    }

    const user = await updateUser(id, updateData);

    // Emitir evento de actualización de usuario
    emitEvent(SOCKET_EVENTS.UPDATE_USER, { user });

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    return NextResponse.json(
      { error: 'Error al actualizar usuario' },
      { status: 500 }
    );
  }
}