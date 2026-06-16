// features/menu/api/create-daily-menu.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { createDailyMenu } from '../data-access/daily-menu.repository';
import { createDailyMenuSchema } from '../schemas/daily-menu.schema';

export async function handleCreateDailyMenu(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    console.log('📝 Datos recibidos para crear menú:', JSON.stringify(body, null, 2));
    
    // Transformar datos
    let processedBody: any = {
      name: body.name,
      description: body.description,
      fullMenuPrice: body.fullMenuPrice,
      halfMenuPrice: body.halfMenuPrice,
      alwaysAvailable: body.alwaysAvailable || false,
      selectionMode: body.selectionMode || 'specific',
      isActive: true,
      starters: body.starters || [],
      mains: body.mains || [],
      desserts: body.desserts || [],
      drinks: body.drinks || [],
    };
    
    // Convertir selectedDates de strings a Date objects
    if (body.selectedDates && body.selectedDates.length > 0) {
      processedBody.selectedDates = body.selectedDates.map((dateStr: string) => new Date(dateStr));
    } else if (body.dates && body.dates.length > 0) {
      processedBody.selectedDates = body.dates.map((dateStr: string) => new Date(dateStr));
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
    
    console.log('📝 Datos procesados:', JSON.stringify(processedBody, (key, value) => 
      value instanceof Date ? value.toISOString() : value, 2));
    
    const menu = await createDailyMenu(processedBody);
    
    console.log('✅ Menú creado correctamente:', menu.id);
    
    return NextResponse.json({ menu }, { status: 201 });
  } catch (error) {
    console.error('❌ Error al crear menú:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Error al crear el menú' },
      { status: 500 }
    );
  }
}