import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { findManyOrders, findManyOrdersWithPagination, findOrderByNumber } from '../data-access/orders.repository';
import { orderFiltersSchema } from '../schemas/order.schema';

export async function handleGetOrders(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    const { searchParams } = new URL(request.url);
    
    const status = searchParams.get('status') || undefined;
    const orderNumber = searchParams.get('orderNumber');
    const search = searchParams.get('search') || undefined;

    // Si se busca por número de pedido (público, no requiere auth)
    if (orderNumber) {
      const order = await findOrderByNumber(parseInt(orderNumber));

      if (!order) {
        return NextResponse.json(
          { error: 'Pedido no encontrado' },
          { status: 404 }
        );
      }

      return NextResponse.json({ order }, { status: 200 });
    }

    // Para listar pedidos, requiere ser ADMIN
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    // Paginación
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = (searchParams.get('sortOrder') === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc';

    const filters = { status };
    const result = orderFiltersSchema.safeParse(filters);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Filtros inválidos', issues: result.error.errors },
        { status: 400 }
      );
    }

    const { orders, pagination } = await findManyOrdersWithPagination({
      ...result.data,
      page,
      limit,
      sortBy,
      sortOrder,
      search
    });

    // Calcular estadísticas con todos los pedidos (sin paginación)
    const allOrders = await findManyOrders({ status: status as any });
    const totalRevenue = allOrders
      .filter(o => o.status === 'COMPLETED')
      .reduce((sum, o) => sum + o.total, 0);
    const pendingCount = allOrders.filter(o => o.status === 'PENDING').length;
    const readyCount = allOrders.filter(o => o.status === 'READY').length;
    const completedCount = allOrders.filter(o => o.status === 'COMPLETED').length;

    return NextResponse.json({ 
      orders,
      pagination,
      stats: {
        total: allOrders.length,
        pending: pendingCount,
        ready: readyCount,
        completed: completedCount,
        totalRevenue
      }
    }, { status: 200 });
  } catch (error) {
    console.error('Error al obtener pedidos:', error);
    return NextResponse.json(
      { error: 'Error al obtener pedidos' },
      { status: 500 }
    );
  }
}