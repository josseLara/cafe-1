// features/products/data-access/products.repository.ts
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { CreateProductInput, UpdateProductInput } from '../schemas/product.schema';

export async function findManyProducts(filters: {
  category?: string;
  published?: boolean;
  search?: string
}) {
  let where: Prisma.ProductWhereInput = {};

  if (filters.category && filters.category !== 'all') {
    where.category = filters.category as any;
  }
  if (filters.published) {
    where.published = true;
  }
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  return prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });
}

export async function findManyProductsWithPagination(filters: {
  category?: string;
  published?: boolean;
  search?: string;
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

  let where: Prisma.ProductWhereInput = {};

  if (filters.category && filters.category !== 'all') {
    where.category = filters.category as any;
  }
  if (filters.published) {
    where.published = true;
  }
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } }
    ];
  }

  // Construir el ordenamiento dinámico
  let orderBy: any = {};
  const validSortFields = ['name', 'price', 'stock', 'createdAt', 'updatedAt'];
  if (validSortFields.includes(sortBy)) {
    orderBy[sortBy] = sortOrder;
  } else {
    orderBy = { createdAt: 'desc' };
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    }),
    prisma.product.count({ where })
  ]);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function findProductById(id: string) {
  return prisma.product.findUnique({ where: { id } });
}

export async function findProductByIdWithRelations(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      saleItems: true,
      tableOrders: true,
      orderItems: true,
      dailyMenuItems: true,
      menuDiscounts: true,
    }
  });
}

export async function findProductsByCategory(category: string) {
  return prisma.product.findMany({
    where: {
      category: category as any,
      published: true
    },
    orderBy: { name: 'asc' }
  });
}

export async function findPublishedProducts() {
  return prisma.product.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' }
  });
}

export async function findFeaturedProducts(limit: number = 4) {
  return prisma.product.findMany({
    where: {
      published: true,
      featured: true
    },
    take: limit,
    orderBy: { createdAt: 'desc' }
  });
}

export async function findLowStockProducts(threshold: number = 5) {
  return prisma.product.findMany({
    where: {
      trackStock: true,
      stock: { lte: threshold }
    },
    orderBy: { stock: 'asc' }
  });
}

export async function findOutOfStockProducts() {
  return prisma.product.findMany({
    where: {
      trackStock: true,
      stock: 0
    },
    orderBy: { name: 'asc' }
  });
}

export async function createProduct(data: CreateProductInput) {
  const productData: Prisma.ProductCreateInput = {
    name: data.name,
    description: data.description,
    price: typeof data.price === 'string' ? parseFloat(data.price) : data.price,
    category: data.category as any,
    stock: data.stock || 0,
    trackStock: data.trackStock !== undefined ? data.trackStock : true,
    published: data.published !== undefined ? data.published : false,
    featured: data.featured !== undefined ? data.featured : false,
    image: data.image || 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop',
  };
  return prisma.product.create({ data: productData });
}

export async function createManyProducts(products: CreateProductInput[]) {
  const productsData: Prisma.ProductCreateManyInput[] = products.map(product => ({
    name: product.name,
    description: product.description,
    price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
    category: product.category as any,
    stock: product.stock || 0,
    trackStock: product.trackStock !== undefined ? product.trackStock : true,
    published: product.published !== undefined ? product.published : false,
    featured: product.featured !== undefined ? product.featured : false,
    image: product.image || 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop',
  }));
  return prisma.product.createMany({ data: productsData });
}

export async function updateProduct(id: string, data: UpdateProductInput) {
  const updateData: Prisma.ProductUpdateInput = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.price !== undefined) updateData.price = typeof data.price === 'string' ? parseFloat(data.price) : data.price;
  if (data.category !== undefined) updateData.category = data.category as any;
  if (data.stock !== undefined) updateData.stock = data.stock;
  if (data.trackStock !== undefined) updateData.trackStock = data.trackStock;
  if (data.published !== undefined) updateData.published = data.published;
  if (data.featured !== undefined) updateData.featured = data.featured;
  if (data.image !== undefined) updateData.image = data.image;

  return prisma.product.update({ where: { id }, data: updateData });
}

export async function updateProductStock(id: string, quantity: number, operation: 'increment' | 'decrement' = 'decrement') {
  const updateData: Prisma.ProductUpdateInput = {};

  if (operation === 'increment') {
    updateData.stock = { increment: quantity };
  } else {
    updateData.stock = { decrement: quantity };
  }

  return prisma.product.update({ where: { id }, data: updateData });
}

export async function deleteProduct(id: string) {
  return prisma.product.delete({ where: { id } });
}

export async function deleteManyProducts(ids: string[]) {
  return prisma.product.deleteMany({
    where: { id: { in: ids } }
  });
}

export async function bulkPublishProducts(ids: string[], published: boolean) {
  return prisma.product.updateMany({
    where: { id: { in: ids } },
    data: { published }
  });
}

export async function bulkFeaturedProducts(ids: string[], featured: boolean) {
  return prisma.product.updateMany({
    where: { id: { in: ids } },
    data: { featured }
  });
}

export async function getProductsStats() {
  const [total, published, featured, lowStock, outOfStock] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { published: true } }),
    prisma.product.count({ where: { featured: true } }),
    prisma.product.count({ where: { trackStock: true, stock: { lte: 5, gt: 0 } } }),
    prisma.product.count({ where: { trackStock: true, stock: 0 } })
  ]);

  const totalValue = await prisma.product.aggregate({
    where: { trackStock: true },
    _sum: { stock: true }
  });

  return {
    total,
    published,
    featured,
    lowStock,
    outOfStock,
    totalStock: totalValue._sum.stock || 0
  };
}

export async function getProductsByCategoryStats() {
  const categories = ['coffee', 'alfajores', 'desserts', 'pastries'];
  const stats = await Promise.all(
    categories.map(async (category) => {
      const count = await prisma.product.count({
        where: { category: category as any }
      });
      const avgPrice = await prisma.product.aggregate({
        where: { category: category as any },
        _avg: { price: true }
      });
      return {
        category,
        count,
        avgPrice: avgPrice._avg.price || 0
      };
    })
  );
  return stats;
}