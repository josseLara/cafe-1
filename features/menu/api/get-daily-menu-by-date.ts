import { NextRequest, NextResponse } from 'next/server';
import { findDailyMenuByDate } from '../data-access/daily-menu.repository';

export async function handleGetDailyMenuByDate(
  request: NextRequest,
  date: string
) {
  try {
    if (!date) {
      return NextResponse.json(
        { error: 'Fecha no proporcionada', menu: null },
        { status: 400 }
      );
    }

    const menuDate = new Date(date);
    
    if (isNaN(menuDate.getTime())) {
      return NextResponse.json(
        { error: 'Fecha inválida' },
        { status: 400 }
      );
    }

    const menu = await findDailyMenuByDate(menuDate);

    return NextResponse.json({ menu: menu || null }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener menú por fecha:', error);
    return NextResponse.json(
      { error: 'Error al obtener menú' },
      { status: 500 }
    );
  }
}