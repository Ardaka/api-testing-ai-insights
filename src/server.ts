import express from 'express';
import { randomUUID } from 'node:crypto';
import { orderInputSchema, type Order } from './domain/order.js';

const app = express();
const port = Number(process.env.PORT ?? 4180);
const orders = new Map<string, Order>();
const idempotencyKeys = new Map<string, Order>();
const prices: Record<string, number> = { 'keyboard-mini': 79, 'desk-lamp': 49 };

app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

app.get('/health', (_request, response) => {
  response.json({ status: 'ok', service: 'orders-api', version: '1.0.0' });
});

app.post('/api/orders', (request, response) => {
  if (request.header('authorization') !== 'Bearer portfolio-demo-token') {
    response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Valid bearer token required' } });
    return;
  }

  const parsed = orderInputSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Order payload is invalid',
        details: parsed.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
      }
    });
    return;
  }

  const unitPrice = prices[parsed.data.productId];
  if (!unitPrice) {
    response.status(404).json({ error: { code: 'PRODUCT_NOT_FOUND', message: 'Product does not exist' } });
    return;
  }

  const key = request.header('idempotency-key');
  if (key && idempotencyKeys.has(key)) {
    response.status(200).json(idempotencyKeys.get(key));
    return;
  }

  const order: Order = {
    id: randomUUID(),
    ...parsed.data,
    status: 'confirmed',
    total: unitPrice * parsed.data.quantity,
    createdAt: new Date().toISOString()
  };
  orders.set(order.id, order);
  if (key) idempotencyKeys.set(key, order);
  response.status(201).location(`/api/orders/${order.id}`).json(order);
});

app.get('/api/orders/:id', (request, response) => {
  const order = orders.get(request.params.id);
  if (!order) {
    response.status(404).json({ error: { code: 'ORDER_NOT_FOUND', message: 'Order does not exist' } });
    return;
  }
  response.json(order);
});

app.use((_request, response) => {
  response.status(404).json({ error: { code: 'ROUTE_NOT_FOUND', message: 'Route does not exist' } });
});

app.listen(port, '127.0.0.1', () => {
  console.log(`Orders API listening on http://127.0.0.1:${port}`);
});

