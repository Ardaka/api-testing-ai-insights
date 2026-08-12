import { z } from 'zod';

export const orderInputSchema = z.object({
  productId: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(10)
});

export type OrderInput = z.infer<typeof orderInputSchema>;

export interface Order extends OrderInput {
  id: string;
  status: 'confirmed';
  total: number;
  createdAt: string;
}

