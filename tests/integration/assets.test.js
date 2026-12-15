// assets.test.js
import supertest from 'supertest';
import { createApp } from '../src/app.js';

let app;
beforeAll(async () => {
  app = createApp();
});

describe('Assets API', () => {
  it('should list assets', async () => {
    const res = await supertest(app)
      .get('/api/v1/assets');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('ASSETS_LIST');
  });

  it('should create asset', async () => {
    const res = await supertest(app)
      .post('/api/v1/assets')
      .send({ symbol: 'BTC', name: 'Bitcoin', assetClass: 'digital' });
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('ASSET_CREATED');
  });

  it('should update price', async () => {
    const res = await supertest(app)
      .post('/api/v1/assets/price')
      .send({ assetId: '507f1f77bcf86cd799439011', priceMinor: 6500000 });
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('PRICE_UPDATED');
  });
});
