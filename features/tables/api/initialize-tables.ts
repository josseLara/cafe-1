import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { countTables, createManyTables } from '../data-access/tables.repository';
import { initializeTablesSchema } from '../schemas/table.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';

export async function handleInitializeTables(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Verificar si ya existen mesas
    const existingTables = await countTables();
    
    if (existingTables > 0) {
      return NextResponse.json(
        { 
          message: 'Las mesas ya fueron inicializadas', 
          count: existingTables,
          alreadyInitialized: true 
        },
        { status: 200 }
      );
    }

    // Obtener configuración de mesas (puede venir del body o usar por defecto)
    let tablesConfig;
    try {
      const body = await request.json();
      tablesConfig = body.tables;
    } catch {
      tablesConfig = null;
    }

    // Usar configuración personalizada o la por defecto
    let tablesToCreate;
    if (tablesConfig && Array.isArray(tablesConfig) && tablesConfig.length > 0) {
      tablesToCreate = tablesConfig;
    } else {
      // Mesas por defecto
      tablesToCreate = [
        { number: 1, name: 'Mesa 1', area: 'main' },
        { number: 2, name: 'Mesa 2', area: 'main' },
        { number: 3, name: 'Mesa 3', area: 'main' },
        { number: 4, name: 'Mesa 4', area: 'main' },
        { number: 5, name: 'Mesa 5', area: 'main' },
        { number: 6, name: 'Mesa 6', area: 'main' },
        { number: 7, name: 'Mesa 7', area: 'main' },
        { number: 8, name: 'Mesa 8', area: 'main' },
        { number: 9, name: 'Mesa 9', area: 'main' },
        { number: 10, name: 'Mesa 10', area: 'main' },
        { number: 11, name: 'Barra 1', area: 'bar' },
        { number: 12, name: 'Barra 2', area: 'bar' },
        { number: 13, name: 'Barra 3', area: 'bar' },
        { number: 14, name: 'Barra 4', area: 'bar' },
      ];
    }

    // Validar configuración
    const validationResult = initializeTablesSchema.safeParse({ tables: tablesToCreate });
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Configuración de mesas inválida', 
          issues: validationResult.error.errors 
        },
        { status: 400 }
      );
    }

    // Crear mesas
    const createdTables = await createManyTables(tablesToCreate);

    // Emitir eventos WebSocket para cada mesa creada
    for (const table of createdTables) {
      emitEvent(SOCKET_EVENTS.NEW_TABLE, { table });
    }

    return NextResponse.json(
      { 
        message: `Creadas ${createdTables.length} mesas exitosamente`,
        count: createdTables.length,
        tables: createdTables 
      }, 
      { status: 201 }
    );
  } catch (error) {
    console.error('Error al inicializar mesas:', error);
    return NextResponse.json(
      { error: 'Error al inicializar mesas' },
      { status: 500 }
    );
  }
}