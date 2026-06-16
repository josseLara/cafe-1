import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ date: string }> }
) {
  const { date } = await params;
  
  try {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    
    // Buscar TODOS los menús disponibles para esta fecha
    const menus = await prisma.dailyMenu.findMany({
      where: {
        isActive: true,
        OR: [
          { alwaysAvailable: true },
          { selectedDates: { has: startDate } },
          {
            AND: [
              { dateRangeStart: { lte: endDate } },
              { dateRangeEnd: { gte: startDate } }
            ]
          }
        ]
      },
      include: {
        starters: true,
        mains: true,
        desserts: true,
        drinks: true,
        extras: true,
      }
    });
    
    // Filtrar por día de semana si aplica
    const dayOfWeek = startDate.getDay();
    const availableMenus = menus.filter(menu => {
      if (menu.selectedWeekDays.length > 0) {
        return menu.selectedWeekDays.includes(dayOfWeek);
      }
      return true;
    });
    
    // Devolver el primero o todos según la necesidad
    if (availableMenus.length === 1) {
      return NextResponse.json({ menu: availableMenus[0] }, { status: 200 });
    }
    
    // Si hay múltiples, devolver array
    return NextResponse.json({ menus: availableMenus }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener menús por fecha:', error);
    return NextResponse.json(
      { error: 'Error al obtener menús' },
      { status: 500 }
    );
  }
}