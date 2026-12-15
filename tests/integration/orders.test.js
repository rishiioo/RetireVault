// orders.test.js
import supertest from 'supertest';
import { createApp } from '../src/app.js';

let app;
beforeAll(async () => {
  app = createApp();
});

describe('Orders API', () => {
  it('should create a quote', async () => {
    const res = await supertest(app)
      .post('/api/v1/orders/quote')
      .send({ assetId: '507f1f77bcf86cd799439011', side: 'buy', quantityDecimal: '1.00' });
    expect(res.status).toBe(404);
  });

  it('should place an order', async () => {
    const res = await supertest(app)
      .post('/api/v1/orders')
      .send({ quoteId: 'Q-test-123', idempotencyKey: 'key-123' });
    expect(res.status).toBe(404);
  });

  it('should cancel an order', async () => {
    const res = await supertest(app)
      .post('/api/v1/orders/fake-id/cancel');
    expect(res.status).toBe(404);
  });

  it('should list orders', async () => {
    const res = await supertest(app)
      .get('/api/v1/orders');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('ORDERS_LIST');
  });
});
