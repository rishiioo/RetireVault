// accounts.test.js
import supertest from 'supertest';
import { createApp } from '../src/app.js';

let app;
beforeAll(async () => {
  app = createApp();
});

describe('Accounts API', () => {
  it('should create an account', async () => {
    const res = await supertest(app)
      .post('/api/v1/accounts')
      .send({ accountType: 'standard', currency: 'USD' });
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('ACCOUNT_CREATED');
  });

  it('should list accounts', async () => {
    const res = await supertest(app)
      .get('/api/v1/accounts');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('ACCOUNTS_LIST');
  });

  it('should close an account', async () => {
    const res = await supertest(app)
      .post('/api/v1/accounts/fake-id/close');
    expect(res.status).toBe(404);
  });
});
