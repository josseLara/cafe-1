// features/sales/api/get-sale-by-id.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findSaleById } from '../data-access/sales.repository';

export async function handleGetSaleById(
  request: NextRequest,
  id: string
) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!id) {
      return NextResponse.json(
        { error: 'ID de venta no proporcionado' },
        { status: 400 }
      );
    }

    const sale = await findSaleById(id);

    if (!sale) {
      return NextResponse.json(
        { error: 'Venta no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({ sale }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener venta:', error);
    return NextResponse.json(
      { error: 'Error al obtener la venta' },
      { status: 500 }
    );
  }
}