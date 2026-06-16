
import { NextRequest, NextResponse } from 'next/server';
import { findTodayMenu } from '../data-access/daily-menu.repository';

export async function handleGetTodayMenu(request: NextRequest) {
  try {
    const menu = await findTodayMenu();
    
    if (!menu) {
      return NextResponse.json(
        { error: 'No hay menú disponible para hoy' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ menu }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener menú de hoy:', error);
    return NextResponse.json(
      { error: 'Error al obtener menú de hoy' },
      { status: 500 }
    );
  }
}