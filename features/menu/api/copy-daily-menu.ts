import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { createDailyMenu, findDailyMenuById } from '../data-access/daily-menu.repository';
import prisma from '@/lib/prisma';

export async function handleCopyDailyMenu(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { fromDate, toDate } = body;
    
    if (!fromDate || !toDate) {
      return NextResponse.json(
        { error: 'Se requieren fechas de origen y destino' },
        { status: 400 }
      );
    }
    
    // Buscar menú origen por ID o por fecha
    let sourceMenu;
    if (fromDate.length === 25) { // es un ID de CUID
      sourceMenu = await findDailyMenuById(fromDate);
    } else {
      // Buscar menú para la fecha
      const targetDate = new Date(fromDate);
      const menus = await prisma.dailyMenu.findMany({
        where: {
          isActive: true,
          OR: [
            { selectedDates: { has: targetDate } },
            {
              AND: [
                { dateRangeStart: { lte: targetDate } },
                { dateRangeEnd: { gte: targetDate } }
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
      sourceMenu = menus[0];
    }
    
    if (!sourceMenu) {
      return NextResponse.json(
        { error: 'No hay menú en la fecha de origen' },
        { status: 404 }
      );
    }
    
    // Crear nuevo menú para la fecha destino
    const targetDate = new Date(toDate);
    
    const newMenu = await createDailyMenu({
      name: sourceMenu.name,
      description: sourceMenu.description,
      fullMenuPrice: sourceMenu.fullMenuPrice,
      halfMenuPrice: sourceMenu.halfMenuPrice,
      isActive: true,
      selectionMode: 'specific',
      selectedDates: [targetDate],
      starters: sourceMenu.starters,
      mains: sourceMenu.mains,
      desserts: sourceMenu.desserts,
      drinks: sourceMenu.drinks,
      extras: sourceMenu.extras,
    });
    
    console.log('✅ Menú copiado correctamente:', newMenu.id);
    
    return NextResponse.json({ menu: newMenu }, { status: 201 });
  } catch (error) {
    console.error('Error al copiar menú:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Error al copiar menú' },
      { status: 500 }
    );
  }
}