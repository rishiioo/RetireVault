// kyc.test.js
import supertest from 'supertest';
import { createApp } from '../src/app.js';

let app;
beforeAll(async () => {
  app = createApp();
});

describe('KYC API', () => {
  it('should get KYC status', async () => {
    const res = await supertest(app)
      .get('/api/v1/kyc/status')
      .set('Authorization', 'Bearer fake-token');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('KYC_STATUS');
  });

  it('should submit KYC data', async () => {
    const res = await supertest(app)
      .post('/api/v1/kyc/submit')
      .send({ documentType: 'passport', documentNumber: 'XX123456' });
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('KYC_SUBMITTED');
  });

  it('should approve KYC', async () => {
    const res = await supertest(app)
      .post('/api/v1/kyc/approve/507f1f77bcf86cd799439011')
      .send({ reason: 'Verified' });
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('KYC_APPROVED');
  });
});
