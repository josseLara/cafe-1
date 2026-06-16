import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { UpdateOrderInput, OrderFilters } from '../schemas/order.schema';


export async function findManyOrdersWithPagination(filters: {
  status?: string;
  orderNumber?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const skip = (page - 1) * limit;
  const sortBy = filters.sortBy || 'createdAt';
  const sortOrder = filters.sortOrder || 'desc';

  let where: Prisma.OrderWhereInput = {};

  if (filters.status && filters.status !== 'all') {
    where.status = filters.status;
  }

  if (filters.orderNumber) {
    where.orderNumber = parseInt(filters.orderNumber);
  }

  if (filters.search) {
    where.OR = [
      { customerName: { contains: filters.search, mode: 'insensitive' } },
      { customerPhone: { contains: filters.search, mode: 'insensitive' } },
      { orderNumber: { equals: parseInt(filters.search) || undefined } }
    ];
  }

  // Construir ordenamiento dinámico
  const orderBy: any = {};
  const validSortFields = ['orderNumber', 'customerName', 'total', 'status', 'createdAt'];
  if (validSortFields.includes(sortBy)) {
    orderBy[sortBy] = sortOrder;
  } else {
    orderBy.createdAt = 'desc';
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        items: {
          include: {
            product: true
          }
        },
        branch: true
      }
    }),
    prisma.order.count({ where })
  ]);

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function findManyOrders(filters: OrderFilters) {
  let where: Prisma.OrderWhereInput = {};

  if (filters.status && filters.status !== 'all') {
    where.status = filters.status;
  }

  if (filters.orderNumber) {
    where.orderNumber = parseInt(filters.orderNumber);
  }

  return prisma.order.findMany({
    where,
    include: {
      items: {
        include: {
          product: true
        }
      },
      branch: true
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function findOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: true
        }
      },
      branch: true
    }
  });
}

export async function findOrderByNumber(orderNumber: number) {
  return prisma.order.findFirst({
    where: { orderNumber },
    include: {
      items: {
        include: {
          product: true
        }
      },
      branch: true
    }
  });
}

export async function createOrderWithItems(data: {
  orderData: {
    customerName: string;
    customerPhone: string;
    pickupTime: string;
    branchId: string;
    subtotal: number;
    tax: number;
    total: number;
    status: string;
    notes?: string | null;
  };
  items: Array<{
    productId: string;
    quantity: number;
    price: number;
    subtotal: number;
    notes?: string | null;
  }>;
}) {
  return prisma.order.create({
    data: {
        ...data.orderData,
        total: data.orderData.total,
        status: data.orderData.status as any,
      items: {
        create: data.items
      }
    },
    include: {
      items: {
        include: {
          product: true
        }
      },
      branch: true
    }
  });
}

export async function updateOrder(id: string, data: UpdateOrderInput) {
  const updateData: Prisma.OrderUpdateInput = {};
  
  if (data.status !== undefined) updateData.status = data.status;
  
  return prisma.order.update({
    where: { id },
    data: updateData,
    include: {
      items: {
        include: {
          product: true
        }
      },
      branch: true
    }
  });
}

export async function updateOrderQRCode(id: string, qrCode: string) {
  return prisma.order.update({
    where: { id },
    data: { qrCode }
  });
}

export async function deleteOrder(id: string) {
  return prisma.order.delete({ where: { id } });
}

export async function findBranchById(id: string) {
  return prisma.branch.findUnique({
    where: { id, isActive: true }
  });
}

export async function updateProductStock(productId: string, quantity: number, decrement: boolean = true) {
  return prisma.product.update({
    where: { id: productId },
    data: {
      stock: decrement ? { decrement: quantity } : { increment: quantity }
    }
  });
}