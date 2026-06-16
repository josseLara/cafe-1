import { NextRequest, NextResponse } from 'next/server';
import { findDiscountByCoupon } from '../data-access/daily-menu.repository';

export async function handleValidateCoupon(
  request: NextRequest,
  code: string
) {
  try {
    if (!code) {
      return NextResponse.json(
        { error: 'Código de cupón requerido' },
        { status: 400 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const total = parseFloat(searchParams.get('total') || '0');
    
    const discount = await findDiscountByCoupon(code.toUpperCase());
    
    if (!discount) {
      return NextResponse.json(
        { valid: false, error: 'Cupón inválido o expirado' },
        { status: 200 }
      );
    }
    
    // Verificar límite de usos
    if (discount.usageLimit && discount.usageCount >= discount.usageLimit) {
      return NextResponse.json(
        { valid: false, error: 'El cupón ha alcanzado su límite de usos' },
        { status: 200 }
      );
    }
    
    // Verificar días de la semana
    const today = new Date().getDay();
    if (discount.daysOfWeek.length > 0 && !discount.daysOfWeek.includes(today)) {
      return NextResponse.json(
        { valid: false, error: 'El cupón no es válido hoy' },
        { status: 200 }
      );
    }
    
    // Verificar horario
    if (discount.startTime && discount.endTime) {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      if (currentTime < discount.startTime || currentTime > discount.endTime) {
        return NextResponse.json(
          { valid: false, error: 'El cupón no es válido en este horario' },
          { status: 200 }
        );
      }
    }
    
    // Verificar compra mínima
    if (discount.minPurchase && total < discount.minPurchase) {
      return NextResponse.json(
        { valid: false, error: `Compra mínima requerida: ${discount.minPurchase}` },
        { status: 200 }
      );
    }
    
    let newTotal = total;
    let discountAmount = 0;
    
    if (discount.type === 'PERCENTAGE') {
      discountAmount = total * (discount.value / 100);
      if (discount.maxDiscount && discountAmount > discount.maxDiscount) {
        discountAmount = discount.maxDiscount;
      }
      newTotal = total - discountAmount;
    } else if (discount.type === 'FIXED') {
      discountAmount = Math.min(discount.value, total);
      newTotal = total - discountAmount;
    }
    
    return NextResponse.json({
      valid: true,
      discount,
      newTotal: Math.max(0, newTotal),
      discountAmount
    }, { status: 200 });
  } catch (error) {
    console.error('Error al validar cupón:', error);
    return NextResponse.json(
      { valid: false, error: 'Error al validar cupón' },
      { status: 500 }
    );
  }
}