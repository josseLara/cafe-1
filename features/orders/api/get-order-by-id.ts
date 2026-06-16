import { NextRequest, NextResponse } from 'next/server';
import { findOrderById } from '../data-access/orders.repository';

export async function handleGetOrderById(
  request: NextRequest,
  id: string
) {
  try {
    if (!id) {
      return NextResponse.json(
        { error: 'ID de pedido no proporcionado' },
        { status: 400 }
      );
    }

    const order = await findOrderById(id);

    if (!order) {
      return NextResponse.json(
        { error: 'Pedido no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener pedido:', error);
    return NextResponse.json(
      { error: 'Error al obtener pedido' },
      { status: 500 }
    );
  }
}