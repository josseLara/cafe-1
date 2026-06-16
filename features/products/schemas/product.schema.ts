import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  description: z.string().min(1, 'La descripción es requerida'),
  price: z.union([z.string(), z.number()]).transform((val) => typeof val === 'string' ? parseFloat(val) : val),
  category: z.enum(['coffee', 'alfajores', 'desserts', 'pastries'], {
    errorMap: () => ({ message: 'Categoría inválida' })
  }),
  stock: z.union([z.string(), z.number()]).optional().transform((val) => typeof val === 'string' ? parseInt(val) || 0 : val || 0),
  trackStock: z.boolean().optional().default(true),
  published: z.boolean().optional().default(false),
  featured: z.boolean().optional().default(false),
  image: z.string().url().optional().default('https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop'),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;