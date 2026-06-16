// features/menu/api/get-daily-menu-by-id.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findDailyMenuById } from '../data-access/daily-menu.repository';

export async function handleGetDailyMenuById(
  request: NextRequest,
  id: string
) {
  try {
    const authUser = await getAuthUser(request);
    const isAdmin = authUser?.role === 'ADMIN';
    
    if (!id) {
      return NextResponse.json(
        { error: 'ID de menú no proporcionado' },
        { status: 400 }
      );
    }
    
    const menu = await findDailyMenuById(id);
    
    if (!menu) {
      return NextResponse.json(
        { error: 'Menú no encontrado' },
        { status: 404 }
      );
    }
    
    // Si no es admin, solo mostrar menús activos
    if (!isAdmin && !menu.isActive) {
      return NextResponse.json(
        { error: 'Menú no disponible' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ menu }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener menú:', error);
    return NextResponse.json(
      { error: 'Error al obtener menú' },
      { status: 500 }
    );
  }
}