import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { updateDailyMenu, findDailyMenuById } from '../data-access/daily-menu.repository';
import { updateDailyMenuSchema } from '../schemas/daily-menu.schema';

export async function handleUpdateDailyMenu(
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
    
    const body = await request.json();
    console.log('📝 Datos recibidos para actualizar menú:', JSON.stringify(body, null, 2));
    
    // Transformar datos igual que en create
    let processedBody: any = {
      name: body.name,
      description: body.description,
      fullMenuPrice: body.fullMenuPrice,
      halfMenuPrice: body.halfMenuPrice,
      alwaysAvailable: body.alwaysAvailable || false,
      selectionMode: body.selectionMode || 'specific',
      isActive: body.isActive !== undefined ? body.isActive : true,
      starters: body.starters || [],
      mains: body.mains || [],
      desserts: body.desserts || [],
      drinks: body.drinks || [],
    };
    
    // Convertir selectedDates
    if (body.selectedDates && body.selectedDates.length > 0) {
      processedBody.selectedDates = body.selectedDates;
    } else if (body.dates && body.dates.length > 0) {
      processedBody.selectedDates = body.dates;
    } else {
      processedBody.selectedDates = [];
    }
    
    // Convertir selectedWeekDays
    if (body.selectedWeekDays) {
      processedBody.selectedWeekDays = body.selectedWeekDays;
    } else if (body.weekDays) {
      processedBody.selectedWeekDays = body.weekDays;
    } else {
      processedBody.selectedWeekDays = [];
    }
    
    // Validar según el modo de selección
    if (!processedBody.alwaysAvailable) {
      if (processedBody.selectionMode === 'specific' && processedBody.selectedDates.length === 0) {
        return NextResponse.json(
          { error: 'Debes seleccionar al menos una fecha' },
          { status: 400 }
        );
      }
      if (processedBody.selectionMode === 'weekly' && processedBody.selectedWeekDays.length === 0) {
        return NextResponse.json(
          { error: 'Debes seleccionar al menos un día de la semana' },
          { status: 400 }
        );
      }
    }
    
    const menu = await updateDailyMenu(id, processedBody);
    
    console.log('✅ Menú actualizado correctamente:', menu.id);
    
    return NextResponse.json({ menu }, { status: 200 });
  } catch (error) {
    console.error('❌ Error al actualizar menú:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Error al actualizar menú' },
      { status: 500 }
    );
  }
}