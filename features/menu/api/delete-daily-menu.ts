import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { deleteDailyMenu, findDailyMenuById } from '../data-access/daily-menu.repository';

export async function handleDeleteDailyMenu(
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
    
    const existingMenu = await findDailyMenuById(id);
    if (!existingMenu) {
      return NextResponse.json(
        { error: 'Menú no encontrado' },
        { status: 404 }
      );
    }
    
    await deleteDailyMenu(id);
    
    return NextResponse.json(
      { message: 'Menú eliminado correctamente' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error al eliminar menú:', error);
    return NextResponse.json(
      { error: 'Error al eliminar menú' },
      { status: 500 }
    );
  }
}