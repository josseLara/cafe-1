import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { createMenuDiscount } from '../data-access/daily-menu.repository';

const discountSchema = {
  name: { required: true },
  type: { required: true, values: ['PERCENTAGE', 'FIXED', 'FREE_ITEM', 'BUY_X_GET_Y'] },
  value: { required: true, min: 0 },
  applyTo: { required: true, values: ['ALL_PRODUCTS', 'CATEGORY', 'SPECIFIC_PRODUCT', 'DAILY_MENU', 'FULL_MENU', 'HALF_MENU'] },
  daysOfWeek: { required: false, type: 'array' },
  startTime: { required: false },
  endTime: { required: false },
  validUntil: { required: false },
  couponCode: { required: false }
};

export async function handleCreateDiscount(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    
    // Validaciones básicas
    if (!body.name) {
      return NextResponse.json(
        { error: 'El nombre del descuento es requerido' },
        { status: 400 }
      );
    }
    
    if (!body.type || !['PERCENTAGE', 'FIXED', 'FREE_ITEM', 'BUY_X_GET_Y'].includes(body.type)) {
      return NextResponse.json(
        { error: 'Tipo de descuento inválido' },
        { status: 400 }
      );
    }
    
    if (body.value === undefined || body.value <= 0) {
      return NextResponse.json(
        { error: 'El valor del descuento debe ser mayor a 0' },
        { status: 400 }
      );
    }
    
    if (!body.applyTo || !['ALL_PRODUCTS', 'CATEGORY', 'SPECIFIC_PRODUCT', 'DAILY_MENU', 'FULL_MENU', 'HALF_MENU'].includes(body.applyTo)) {
      return NextResponse.json(
        { error: 'Aplicación de descuento inválida' },
        { status: 400 }
      );
    }
    
    const discount = await createMenuDiscount({
      name: body.name,
      description: body.description,
      type: body.type,
      value: body.value,
      applyTo: body.applyTo,
      productId: body.productId,
      dailyMenuId: body.dailyMenuId,
      daysOfWeek: body.daysOfWeek || [],
      startTime: body.startTime,
      endTime: body.endTime,
      validUntil: body.validUntil ? new Date(body.validUntil) : null,
      couponCode: body.couponCode,
      requiresCoupon: !!body.couponCode,
      isActive: true,
    });
    
    return NextResponse.json({ discount }, { status: 201 });
  } catch (error) {
    console.error('Error al crear descuento:', error);
    return NextResponse.json(
      { error: 'Error al crear descuento' },
      { status: 500 }
    );
  }
}