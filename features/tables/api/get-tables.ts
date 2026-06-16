// features/tables/api/get-tables.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findManyTables } from '../data-access/tables.repository';

export async function handleGetTables(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const tables = await findManyTables();
    return NextResponse.json({ tables }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener mesas:', error);
    return NextResponse.json(
      { error: 'Error al obtener mesas' },
      { status: 500 }
    );
  }
}