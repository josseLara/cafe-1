import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { UpdateSaleInput, SaleFilters } from '../schemas/sale.schema';

export async function findManySales(filters: {
  startDate?: string;
  endDate?: string;
  status?: string;
  paymentMethod?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const page = filters.page || 1;
  const limit = filters.limit || 10;
  const skip = (page - 1) * limit;
  const sortBy = filters.sortBy || 'createdAt';
  const sortOrder = filters.sortOrder || 'desc';

  let where: Prisma.SaleWhereInput = {};

  if (filters.startDate && filters.endDate) {
    where.createdAt = {
      gte: new Date(filters.startDate),
      lte: new Date(filters.endDate),
    };
  }

  if (filters.status && filters.status !== 'all') {
    where.status = filters.status as any;
  }

  if (filters.paymentMethod && filters.paymentMethod !== 'all') {
    where.paymentMethod = filters.paymentMethod as any;
  }

  // Construir ordenamiento dinámico
  const orderBy: any = {};
  const validSortFields = ['createdAt', 'total', 'subtotal'];
  if (validSortFields.includes(sortBy)) {
    orderBy[sortBy] = sortOrder;
  } else {
    orderBy.createdAt = 'desc';
  }

  const [sales, total] = await Promise.all([
    prisma.sale.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    }),
    prisma.sale.count({ where })
  ]);

  return {
    sales,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function findSaleById(id: string) {
  return prisma.sale.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: true
        }
      }
    }
  });
}

export async function findSalesForStats(startDate: Date) {
  return prisma.sale.findMany({
    where: {
      createdAt: { gte: startDate },
      status: 'COMPLETED'
    },
    include: {
      items: {
        include: {
          product: true
        }
      }
    },
    orderBy: { createdAt: 'asc' }
  });
}

export async function createSaleWithItems(data: {
  saleData: {
    subtotal: number;
    tax: number;
    total: number;
    paymentMethod: string;
    tableNumber?: number | null;
    waiterName?: string | null;
    notes?: string | null;
  };
  items: Array<{
    productId: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
}) {
  return prisma.sale.create({
    data: {
      ...data.saleData,
      paymentMethod: data.saleData.paymentMethod as any,
      items: {
        create: data.items
      }
    },
    include: {
      items: {
        include: {
          product: true
        }
      }
    }
  });
}

export async function updateSale(id: string, data: UpdateSaleInput) {
  const updateData: Prisma.SaleUpdateInput = {};
  
  if (data.status !== undefined) updateData.status = data.status;
  if (data.paymentMethod !== undefined) updateData.paymentMethod = data.paymentMethod;
  if (data.notes !== undefined) updateData.notes = data.notes;
  
  return prisma.sale.update({
    where: { id },
    data: updateData,
    include: {
      items: {
        include: {
          product: true
        }
      }
    }
  });
}

export async function deleteSale(id: string) {
  return prisma.sale.delete({ where: { id } });
}

export async function updateProductStock(productId: string, quantity: number, increment: boolean = false) {
  return prisma.product.update({
    where: { id: productId },
    data: { 
      stock: increment ? { increment: quantity } : { decrement: quantity }
    }
  });
}