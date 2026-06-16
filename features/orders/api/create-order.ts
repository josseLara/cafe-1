import { NextRequest, NextResponse } from 'next/server';
import { createOrderWithItems, findBranchById, updateProductStock, findOrderById } from '../data-access/orders.repository';
import { createOrderSchema } from '../schemas/order.schema';
import { emitEvent, SOCKET_EVENTS } from '@/lib/websocket/socket-emitter';
import prisma from '@/lib/prisma';

export async function handleCreateOrder(request: NextRequest) {
  try {
    const body = await request.json();
    const result = createOrderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const { customerName, customerPhone, pickupTime, branchId, items, notes } = result.data;

    // Validar sucursal
    const branch = await findBranchById(branchId);
    if (!branch) {
      return NextResponse.json(
        { error: 'Sucursal no encontrada o inactiva' },
        { status: 404 }
      );
    }

    let subtotal = 0;
    const orderItems = [];

    // Procesar cada item del pedido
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

      // Verificar stock solo si el producto controla inventario
      if (product.trackStock && product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}` },
          { status: 400 }
        );
      }

      const itemSubtotal = product.price * item.quantity;
      subtotal += itemSubtotal;

      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
        subtotal: itemSubtotal,
        notes: item.notes || null
      });

      // Descontar stock solo si el producto controla inventario
      if (product.trackStock) {
        await updateProductStock(product.id, item.quantity, true);
      }
    }

    const tax = subtotal * 0.21;
    const total = subtotal + tax;

    // Crear el pedido
    const order = await createOrderWithItems({
      orderData: {
        customerName,
        customerPhone,
        pickupTime: pickupTime || new Date().toLocaleTimeString(),
        branchId,
        subtotal,
        tax,
        total,
        status: 'PENDING',
        notes: notes || null,
      },
      items: orderItems
    });

    // Generar QR code
    const qrData = JSON.stringify({
      orderNumber: order.orderNumber,
      orderId: order.id
    });

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;
    await updateOrderQRCode(order.id, qrUrl);

    // Obtener el pedido actualizado con QR
    const updatedOrder = await findOrderById(order.id);

    // Formatear número de pedido
    const formattedOrder = {
      ...updatedOrder,
      orderNumber: updatedOrder!.orderNumber.toString().padStart(3, '0')
    };

    // Emitir evento de nuevo pedido
    emitEvent(SOCKET_EVENTS.NEW_ORDER, { order: formattedOrder });

    return NextResponse.json({ order: formattedOrder }, { status: 201 });
  } catch (error) {
    console.error('Error al crear pedido:', error);
    return NextResponse.json(
      { error: 'Error al crear el pedido' },
      { status: 500 }
    );
  }
}