import { z } from 'zod';

// Schema para items de venta
export const saleItemSchema = z.object({
  productId: z.string().min(1, 'ID de producto requerido'),
  quantity: z.number().int().min(1, 'La cantidad debe ser al menos 1'),
});

// Schema para crear venta
export const createSaleSchema = z.object({
  items: z.array(saleItemSchema).min(1, 'La venta debe tener al menos un producto'),
  paymentMethod: z.enum(['CASH', 'CARD', 'QR', 'TRANSFER'], {
    errorMap: () => ({ message: 'Método de pago inválido' })
  }),
  tableNumber: z.number().int().optional().nullable(),
  waiterName: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

// Schema para actualizar venta
export const updateSaleSchema = z.object({
  status: z.enum(['COMPLETED', 'PENDING', 'CANCELLED', 'REFUNDED']).optional(),
  paymentMethod: z.enum(['CASH', 'CARD', 'QR', 'TRANSFER']).optional(),
  notes: z.string().optional().nullable(),
});

// Schema para filtros
export const saleFiltersSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  status: z.enum(['COMPLETED', 'PENDING', 'CANCELLED', 'REFUNDED', 'all']).optional(),
  paymentMethod: z.enum(['CASH', 'CARD', 'QR', 'TRANSFER', 'all']).optional(),
});

// Schema para estadísticas
export const statsFiltersSchema = z.object({
  period: z.enum(['day', 'week', 'month', 'year']).optional().default('week'),
});

export type CreateSaleInput = z.infer<typeof createSaleSchema>;
export type UpdateSaleInput = z.infer<typeof updateSaleSchema>;
export type SaleFilters = z.infer<typeof saleFiltersSchema>;
export type StatsFilters = z.infer<typeof statsFiltersSchema>;