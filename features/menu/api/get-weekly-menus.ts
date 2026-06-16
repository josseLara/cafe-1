import { NextRequest, NextResponse } from 'next/server';
import { findWeeklyMenus } from '../data-access/daily-menu.repository';

export async function handleGetWeeklyMenus(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDateParam = searchParams.get('startDate');
    
    let startDate = new Date();
    if (startDateParam) {
      startDate = new Date(startDateParam);
    }
    
    const menus = await findWeeklyMenus(startDate);
    
    return NextResponse.json({ menus }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener menús semanales:', error);
    return NextResponse.json(
      { error: 'Error al obtener menús semanales' },
      { status: 500 }
    );
  }
}