import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findSalesForStats } from '../data-access/sales.repository';
import { statsFiltersSchema } from '../schemas/sale.schema';

export async function handleGetSalesStats(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'week';

    const result = statsFiltersSchema.safeParse({ period });
    if (!result.success) {
      return NextResponse.json(
        { error: 'Período inválido', issues: result.error.errors },
        { status: 400 }
      );
    }

    let startDate = new Date();
    let groupFormat: 'day' | 'week' | 'month' | 'year' = 'day';
    
    switch (result.data.period) {
      case 'day':
        startDate.setHours(0, 0, 0, 0);
        groupFormat = 'day';
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        groupFormat = 'day';
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        groupFormat = 'day';
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        groupFormat = 'month';
        break;
    }

    const sales = await findSalesForStats(startDate);

    // Agrupar ventas por período
    const salesByPeriod: { [key: string]: { date: string; total: number; count: number } } = {};
    
    for (const sale of sales) {
      let key: string;
      let displayDate: string;
      const date = new Date(sale.createdAt);
      
      if (groupFormat === 'month') {
        key = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        displayDate = key;
      } else {
        key = date.toISOString().split('T')[0];
        displayDate = key;
      }
      
      if (!salesByPeriod[key]) {
        salesByPeriod[key] = { date: displayDate, total: 0, count: 0 };
      }
      salesByPeriod[key].total += sale.total;
      salesByPeriod[key].count += 1;
    }
    
    const chartData = Object.values(salesByPeriod).sort((a, b) => 
      a.date.localeCompare(b.date)
    );

    // Top productos
    const productSales = new Map();
    for (const sale of sales) {
      for (const item of sale.items) {
        const current = productSales.get(item.productId) || { quantity: 0, revenue: 0 };
        current.quantity += item.quantity;
        current.revenue += item.subtotal;
        current.product = item.product;
        productSales.set(item.productId, current);
      }
    }

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Métodos de pago
    const paymentMethods = {
      CASH: 0,
      CARD: 0,
      QR: 0,
      TRANSFER: 0
    };

    for (const sale of sales) {
      paymentMethods[sale.paymentMethod] += sale.total;
    }

    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const averageTicket = sales.length > 0 ? totalRevenue / sales.length : 0;

    return NextResponse.json({
      stats: {
        totalSales: sales.length,
        totalRevenue,
        averageTicket,
        topProducts,
        paymentMethods,
        chartData
      }
    }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return NextResponse.json(
      { error: 'Error al obtener estadísticas' },
      { status: 500 }
    );
  }
}