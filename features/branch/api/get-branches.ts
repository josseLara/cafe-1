import { NextRequest, NextResponse } from 'next/server';
import { branchFiltersSchema } from '../schemas/branch.schema';
import { findManyBranchesWithPagination } from '../data-access/branches.repository';

export async function handleGetBranches(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get('isActive') || 'true';
    
    // Paginación
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const sortBy = searchParams.get('sortBy') || 'order';
    const sortOrder = (searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc';
    const search = searchParams.get('search') || undefined;

    const filters = { isActive };
    const result = branchFiltersSchema.safeParse(filters);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Filtros inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const { branches, pagination } = await findManyBranchesWithPagination({
      ...result.data,
      page,
      limit,
      sortBy,
      sortOrder,
      search
    });

    return NextResponse.json({ branches, pagination }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener sucursales:', error);
    return NextResponse.json(
      { error: 'Error al obtener sucursales' },
      { status: 500 }
    );
  }
}