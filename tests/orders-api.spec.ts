import { expect, test } from '@playwright/test';
import { errorContract, healthContract, orderContract } from './contracts.js';

const auth = { Authorization: 'Bearer portfolio-demo-token' };

test('health response follows the service contract @smoke', async ({ request }) => {
  const response = await request.get('/health');
  expect(response.status()).toBe(200);
  expect(healthContract.parse(await response.json())).toMatchObject({ status: 'ok', service: 'orders-api' });
});

test('creates and retrieves an order @smoke', async ({ request }) => {
  const created = await request.post('/api/orders', {
    headers: auth,
    data: { productId: 'keyboard-mini', quantity: 2 }
  });

  expect(created.status()).toBe(201);
  const order = orderContract.parse(await created.json());
  expect(order.total).toBe(158);
  expect(created.headers().location).toBe(`/api/orders/${order.id}`);

  const fetched = await request.get(`/api/orders/${order.id}`);
  expect(fetched.status()).toBe(200);
  expect(orderContract.parse(await fetched.json())).toEqual(order);
});

test('rejects a request without authentication @negative', async ({ request }) => {
  const response = await request.post('/api/orders', {
    data: { productId: 'desk-lamp', quantity: 1 }
  });

  expect(response.status()).toBe(401);
  expect(errorContract.parse(await response.json()).error.code).toBe('UNAUTHORIZED');
});

test('returns useful validation details @negative', async ({ request }) => {
  const response = await request.post('/api/orders', {
    headers: auth,
    data: { productId: '', quantity: 0 }
  });

  expect(response.status()).toBe(400);
  const body = errorContract.parse(await response.json());
  expect(body.error.code).toBe('VALIDATION_ERROR');
  expect(body.error.details?.map((detail) => detail.field)).toEqual(expect.arrayContaining(['productId', 'quantity']));
});

test('reuses an order for the same idempotency key @regression', async ({ request }) => {
  const options = {
    headers: { ...auth, 'Idempotency-Key': 'portfolio-check-101' },
    data: { productId: 'desk-lamp', quantity: 1 }
  };
  const first = await request.post('/api/orders', options);
  const second = await request.post('/api/orders', options);

  expect(first.status()).toBe(201);
  expect(second.status()).toBe(200);
  expect((await second.json()).id).toBe((await first.json()).id);
});
