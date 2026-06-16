import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findManySales, findSalesForStats } from '../data-access/sales.repository';
import { saleFiltersSchema, statsFiltersSchema } from '../schemas/sale.schema';

export async function handleGetSales(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    
    if (!authUser) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No tienes permisos para ver esta información' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    
    // Verificar si se solicitan estadísticas
    const isStats = searchParams.get('stats') === 'true';
    
    if (isStats) {
      // Obtener estadísticas
      const period = searchParams.get('period') || 'week';
      const statsResult = statsFiltersSchema.safeParse({ period });
      
      if (!statsResult.success) {
        return NextResponse.json(
          { error: 'Período inválido', issues: statsResult.error.errors },
          { status: 400 }
        );
      }

      let startDate = new Date();
      let groupFormat: 'day' | 'week' | 'month' | 'year' = 'day';
      
      switch (statsResult.data.period) {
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
    }
    
    // Si no son estadísticas, obtener ventas normales con filtros y paginación
    const filters = {
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      status: searchParams.get('status') || undefined,
      paymentMethod: searchParams.get('paymentMethod') || undefined,
    };

    // Paginación
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = (searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc';

    const result = saleFiltersSchema.safeParse(filters);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Filtros inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    // Obtener ventas paginadas
    const { sales, pagination } = await findManySales({
      ...result.data,
      page,
      limit,
      sortBy,
      sortOrder
    });

    // Calcular estadísticas con todas las ventas (sin paginación para los totales)
    const allSalesData = await findManySales({ ...result.data, page: 1, limit: 10000 });
    const allSales = allSalesData.sales;
    
    const totalSales = allSales.reduce((sum, sale) => sum + sale.total, 0);
    const completedSales = allSales.filter(s => s.status === 'COMPLETED').reduce((sum, sale) => sum + sale.total, 0);
    const averageTicketNormal = allSales.length > 0 ? totalSales / allSales.length : 0;

    return NextResponse.json({ 
      sales,
      pagination,
      stats: {
        total: allSales.length,
        totalAmount: totalSales,
        completedAmount: completedSales,
        averageTicket: averageTicketNormal
      }
    }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener ventas/estadísticas:', error);
    return NextResponse.json(
      { error: 'Error al obtener la información' },
      { status: 500 }
    );
  }
}