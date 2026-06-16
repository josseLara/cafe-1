import { z } from 'zod';

// Schema para items del pedido
export const orderItemSchema = z.object({
  productId: z.string().min(1, 'ID de producto requerido'),
  quantity: z.number().int().min(1, 'La cantidad debe ser al menos 1'),
  notes: z.string().optional().nullable(),
});

// Schema para crear pedido
export const createOrderSchema = z.object({
  customerName: z.string().min(1, 'El nombre del cliente es requerido'),
  customerPhone: z.string().min(1, 'El teléfono del cliente es requerido'),
  pickupTime: z.string().optional(),
  branchId: z.string().min(1, 'Debes seleccionar una sucursal'),
  items: z.array(orderItemSchema).min(1, 'El pedido debe tener al menos un producto'),
  notes: z.string().optional().nullable(),
});

// Schema para actualizar pedido
export const updateOrderSchema = z.object({
  status: z.enum(['PENDING', 'PENDING_PAYMENT', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED']).optional(),
});

// Schema para filtros de pedidos
export const orderFiltersSchema = z.object({
  status: z.enum(['PENDING', 'PENDING_PAYMENT', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED', 'all']).optional(),
  orderNumber: z.string().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type OrderFilters = z.infer<typeof orderFiltersSchema>;