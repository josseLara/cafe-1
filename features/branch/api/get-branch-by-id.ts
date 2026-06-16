import { NextRequest, NextResponse } from 'next/server';
import { findBranchById } from '../data-access/branches.repository';

export async function handleGetBranchById(
  request: NextRequest,
  id: string
) {
  try {
    if (!id) {
      return NextResponse.json(
        { error: 'ID de sucursal no proporcionado' },
        { status: 400 }
      );
    }

    const branch = await findBranchById(id);

    if (!branch) {
      return NextResponse.json(
        { error: 'Sucursal no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({ branch }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener sucursal:', error);
    return NextResponse.json(
      { error: 'Error al obtener sucursal' },
      { status: 500 }
    );
  }
}