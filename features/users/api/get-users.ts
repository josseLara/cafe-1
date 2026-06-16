import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findManyUsersWithPagination } from '../data-access/users.repository';
import { userFiltersSchema } from '../schemas/user.schema';

export async function handleGetUsers(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No tienes permisos para ver esta información' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);

    // Paginación
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Ordenamiento
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = (searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc';

    const filters = {
      search: searchParams.get('search') || undefined,
      role: searchParams.get('role') || undefined,
    };

    const result = userFiltersSchema.safeParse(filters);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Filtros inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const { users, pagination } = await findManyUsersWithPagination({
      ...result.data,
      page,
      limit,
      sortBy,
      sortOrder
    });

    return NextResponse.json({ users, pagination }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    return NextResponse.json(
      { error: 'Error al obtener usuarios' },
      { status: 500 }
    );
  }
}