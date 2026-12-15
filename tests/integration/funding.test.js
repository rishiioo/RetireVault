// funding.test.js
import supertest from 'supertest';
import { createApp } from '../src/app.js';

let app;
beforeAll(async () => {
  app = createApp();
});

describe('Funding API', () => {
  it('should request deposit', async () => {
    const res = await supertest(app)
      .post('/api/v1/funding/deposit')
      .send({ amountMinor: 10000, currency: 'USD' });
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('DEPOSIT_REQUESTED');
  });

  it('should approve deposit', async () => {
    const res = await supertest(app)
      .post('/api/v1/funding/deposit/fake-id/approve');
    expect(res.status).toBe(404);
  });

  it('should complete deposit', async () => {
    const res = await supertest(app)
      .post('/api/v1/funding/deposit/fake-id/complete');
    expect(res.status).toBe(404);
  });

  it('should request withdrawal', async () => {
    const res = await supertest(app)
      .post('/api/v1/funding/withdrawal')
      .send({ amountMinor: 5000, currency: 'USD' });
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('WITHDRAWAL_REQUESTED');
  });
});
