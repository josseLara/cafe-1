import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findManyDailyMenus } from '../data-access/daily-menu.repository';

export async function handleGetDailyMenus(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    const isAdmin = authUser?.role === 'ADMIN';
    
    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get('isActive');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    // Paginación
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;
    
    let filters: any = {};
    
    // Solo ADMIN puede ver menús inactivos
    if (isAdmin) {
      if (isActive === 'true') filters.isActive = true;
      else if (isActive === 'false') filters.isActive = false;
    } else {
      filters.isActive = true;
    }
    
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    
    const { menus, total } = await findManyDailyMenus(filters, skip, limit);
    
    return NextResponse.json({ 
      menus,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener menús:', error);
    return NextResponse.json(
      { error: 'Error al obtener menús' },
      { status: 500 }
    );
  }
}