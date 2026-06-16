import { NextRequest, NextResponse } from 'next/server';
import { findProductById } from '../data-access/products.repository';

export async function handleGetProductById(
  request: NextRequest,
  id: string
) {
  try {
    if (!id) {
      return NextResponse.json(
        { error: 'ID de producto no proporcionado' },
        { status: 400 }
      );
    }

    const product = await findProductById(id);

    if (!product) {
      return NextResponse.json(
        { error: 'Producto no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener producto:', error);
    return NextResponse.json(
      { error: 'Error al obtener producto' },
      { status: 500 }
    );
  }
}