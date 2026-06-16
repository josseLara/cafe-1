import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findTableById } from '../data-access/tables.repository';

export async function handleGetTableById(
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
        { error: 'ID de mesa no proporcionado' },
        { status: 400 }
      );
    }

    const table = await findTableById(id);

    if (!table) {
      return NextResponse.json(
        { error: 'Mesa no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({ table }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener mesa:', error);
    return NextResponse.json(
      { error: 'Error al obtener mesa' },
      { status: 500 }
    );
  }
}