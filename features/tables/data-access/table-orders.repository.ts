import prisma from '@/lib/prisma';

export async function createTableOrder(data: {
  tableId: string;
  productId: string;
  quantity: number;
  price: number;
  subtotal: number;
  notes?: string | null;
}) {
  return prisma.tableOrder.create({ data });
}

export async function findTableOrderById(id: string) {
  return prisma.tableOrder.findUnique({
    where: { id },
    include: { product: true }
  });
}

export async function deleteTableOrder(id: string) {
  return prisma.tableOrder.delete({ where: { id } });
}

export async function findTableOrdersByTableId(tableId: string) {
  return prisma.tableOrder.findMany({
    where: { tableId },
    include: { product: true }
  });
}