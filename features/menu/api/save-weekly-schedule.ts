import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { saveWeeklySchedule } from '../data-access/daily-menu.repository';

export async function handleSaveWeeklySchedule(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    
    if (!body.name) {
      return NextResponse.json(
        { error: 'El nombre de la programación es requerido' },
        { status: 400 }
      );
    }
    
    const schedule = await saveWeeklySchedule({
      name: body.name,
      description: body.description,
      mondayId: body.mondayId,
      tuesdayId: body.tuesdayId,
      wednesdayId: body.wednesdayId,
      thursdayId: body.thursdayId,
      fridayId: body.fridayId,
      saturdayId: body.saturdayId,
      sundayId: body.sundayId,
      isActive: body.isActive !== undefined ? body.isActive : true,
    });
    
    return NextResponse.json({ schedule }, { status: 201 });
  } catch (error) {
    console.error('Error al guardar programación semanal:', error);
    return NextResponse.json(
      { error: 'Error al guardar programación semanal' },
      { status: 500 }
    );
  }
}