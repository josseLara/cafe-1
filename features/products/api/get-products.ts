import { NextRequest, NextResponse } from 'next/server';
import { findManyProductsWithPagination } from '../data-access/products.repository';

export async function handleGetProducts(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;
    const published = searchParams.get('published') === 'true';
    const search = searchParams.get('search') || undefined;
    
    // Paginación
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    
    // Ordenamiento
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc';

    const result = await findManyProductsWithPagination({
      category,
      published,
      search,
      page,
      limit,
      sortBy,
      sortOrder
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return NextResponse.json(
      { error: 'Error al obtener productos' },
      { status: 500 }
    );
  }
}