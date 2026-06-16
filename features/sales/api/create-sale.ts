import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { createSaleWithItems, updateProductStock, findSaleById } from '../data-access/sales.repository';
import { createSaleSchema } from '../schemas/sale.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';
import prisma from '@/lib/prisma';

export async function handleCreateSale(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const result = createSaleSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const { items, paymentMethod, tableNumber, waiterName, notes } = result.data;

    let subtotal = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      });

      if (!product) {
        return NextResponse.json(
          { error: `Producto no encontrado: ${item.productId}` },
          { status: 404 }
        );
      }

      if (product.trackStock && product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}` },
          { status: 400 }
        );
      }

      const itemSubtotal = product.price * item.quantity;
      subtotal += itemSubtotal;

      saleItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemSubtotal
      });

      if (product.trackStock) {
        await updateProductStock(product.id, item.quantity, false);
      }
    }

    const tax = subtotal * 0.21;
    const total = subtotal + tax;

    const sale = await createSaleWithItems({
      saleData: {
        subtotal,
        tax,
        total,
        paymentMethod,
        tableNumber: tableNumber || null,
        waiterName: waiterName || null,
        notes: notes || null,
      },
      items: saleItems
    });

    emitEvent(SOCKET_EVENTS.NEW_SALE, { sale });

    return NextResponse.json({ sale }, { status: 201 });
  } catch (error) {
    console.error('Error al crear venta:', error);
    return NextResponse.json(
      { error: 'Error al crear la venta' },
      { status: 500 }
    );
  }
}