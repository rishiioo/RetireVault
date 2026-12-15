// portfolio.test.js
import supertest from 'supertest';
import { createApp } from '../src/app.js';

let app;
beforeAll(async () => {
  app = createApp();
});

describe('Portfolio API', () => {
  it('should get portfolio', async () => {
    const res = await supertest(app)
      .get('/api/v1/portfolio/fake-id');
    expect(res.status).toBe(404);
  });

  it('should get performance', async () => {
    const res = await supertest(app)
      .get('/api/v1/portfolio/fake-id/performance?range=1M');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('PERFORMANCE');
  });
});
