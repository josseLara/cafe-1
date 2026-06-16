import { NextRequest, NextResponse } from 'next/server';
import { handleInitializeTables } from '@/features/tables/api/initialize-tables';

// POST: Inicializar mesas por defecto
export async function POST(request: NextRequest) {
  return handleInitializeTables(request);
}

// GET: Verificar si las mesas ya están inicializadas
export async function GET(request: NextRequest) {
  try {
    const { countTables } = await import('@/features/tables/data-access/tables.repository');
    const count = await countTables();
    
    return NextResponse.json({ 
      initialized: count > 0,
      count 
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Error al verificar' }, { status: 500 });
  }
}