import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findTableById, updateTableTotalAmount, clearTableOrders } from '../data-access/tables.repository';
import { createTableOrder, deleteTableOrder, findTableOrderById } from '../data-access/table-orders.repository';
import { addOrderSchema, removeOrderSchema, closeTableSchema } from '../schemas/table.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';
import prisma from '@/lib/prisma';

async function handleAddOrder(tableId: string, orders: any[]) {
  const table = await findTableById(tableId);
  if (!table) {
    return { error: 'Mesa no encontrada', table: null };
  }

  for (const order of orders) {
    const product = await prisma.product.findUnique({
      where: { id: order.productId }
    });

    if (!product) {
      return { error: `Producto no encontrado: ${order.productId}`, table: null };
    }

    if (product.trackStock == false && product.stock < order.quantity) {
      return { 
        error: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}`, 
        table: null 
      };
    }

    if (product.trackStock == false ) {
      await prisma.product.update({
        where: { id: product.id },
        data: { stock: product.stock - order.quantity }
      });
    }

    await createTableOrder({
      tableId,
      productId: order.productId,
      quantity: order.quantity,
      price: product.price,
      subtotal: product.price * order.quantity,
      notes: order.notes
    });
  }

  const updatedTable = await findTableById(tableId);
  const total = updatedTable!.orders.reduce((sum, o) => sum + o.subtotal, 0);
  const finalTable = await updateTableTotalAmount(tableId, total);

  return { error: null, table: finalTable };
}

async function handleRemoveOrder(tableId: string, orderId: string) {
  const orderToRemove = await findTableOrderById(orderId);

  if (!orderToRemove) {
    return { error: 'Pedido no encontrado', table: null };
  }

  if (orderToRemove.product.trackStock == false ) {
    await prisma.product.update({
      where: { id: orderToRemove.productId },
      data: { stock: orderToRemove.product.stock + orderToRemove.quantity }
    });
  }

  await deleteTableOrder(orderId);

  const updatedTable = await findTableById(tableId);
  const total = updatedTable!.orders.reduce((sum, o) => sum + o.subtotal, 0);
  const finalTable = await updateTableTotalAmount(tableId, total);

  return { error: null, table: finalTable };
}

async function handleCloseTable(tableId: string) {
  const table = await findTableById(tableId);

  if (!table) {
    return { error: 'Mesa no encontrada', table: null };
  }

  if (table.orders.length === 0) {
    return { error: 'No hay pedidos para cerrar', table: null };
  }

  const subtotal = table.totalAmount;
  const tax = subtotal * 0.21;
  const total = subtotal + tax;

  const saleItems = table.orders.map((order) => ({
    productId: order.productId,
    quantity: order.quantity,
    price: order.price,
    subtotal: order.subtotal
  }));

  const sale = await prisma.sale.create({
    data: {
      subtotal,
      tax,
      total,
      paymentMethod: 'CASH',
      status: 'COMPLETED',
      tableNumber: table.number,
      tableId: table.id,
      customerName: table.customerName,
      waiterName: table.waiterName,
      items: {
        create: saleItems
      }
    }
  });

  emitEvent(SOCKET_EVENTS.NEW_SALE, { sale });

  const clearedTable = await clearTableOrders(tableId);
  return { error: null, table: clearedTable };
}

export async function handleTableActions(
  request: NextRequest,
  id: string
) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { action } = body;

    let result;

    if (action === 'addOrder') {
      const validation = addOrderSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json({ error: 'Datos inválidos', issues: validation.error.errors }, { status: 400 });
      }
      result = await handleAddOrder(id, validation.data.orders);
    } 
    else if (action === 'removeOrder') {
      const validation = removeOrderSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json({ error: 'Datos inválidos', issues: validation.error.errors }, { status: 400 });
      }
      result = await handleRemoveOrder(id, validation.data.orderId);
    }
    else if (action === 'close') {
      const validation = closeTableSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json({ error: 'Datos inválidos', issues: validation.error.errors }, { status: 400 });
      }
      result = await handleCloseTable(id);
    }
    else {
      return NextResponse.json({ error: 'Acción no válida' }, { status: 400 });
    }

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    if (result.table) {
      emitEvent(SOCKET_EVENTS.UPDATE_TABLE, { table: result.table });
    }

    return NextResponse.json({ table: result.table }, { status: 200 });
  } catch (error) {
    console.error('Error en acción de mesa:', error);
    return NextResponse.json(
      { error: 'Error al procesar la acción' },
      { status: 500 }
    );
  }
}