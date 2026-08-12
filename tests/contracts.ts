import { z } from 'zod';

export const healthContract = z.object({
  status: z.literal('ok'),
  service: z.literal('orders-api'),
  version: z.string().regex(/^\d+\.\d+\.\d+$/)
});

export const orderContract = z.object({
  id: z.string().uuid(),
  productId: z.string(),
  quantity: z.number().int().positive(),
  status: z.literal('confirmed'),
  total: z.number().positive(),
  createdAt: z.string().datetime()
});

export const errorContract = z.object({
  error: z.object({
    code: z.string(),
    message: z.string().min(1),
    details: z.array(z.object({ field: z.string(), message: z.string() })).optional()
  })
});

