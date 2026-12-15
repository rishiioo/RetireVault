// support.test.js
import supertest from 'supertest';
import { createApp } from '../src/app.js';

let app;
beforeAll(async () => {
  app = createApp();
});

describe('Support API', () => {
  it('should create ticket', async () => {
    const res = await supertest(app)
      .post('/api/v1/support')
      .send({ subject: 'Need help', message: 'Help me' });
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('TICKET_CREATED');
  });

  it('should list tickets', async () => {
    const res = await supertest(app)
      .get('/api/v1/support');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('TICKETS_LIST');
  });

  it('should get ticket', async () => {
    const res = await supertest(app)
      .get('/api/v1/support/fake-id');
    expect(res.status).toBe(404);
  });

  it('should add message', async () => {
    const res = await supertest(app)
      .post('/api/v1/support/fake-id/message')
      .send({ message: 'Hello' });
    expect(res.status).toBe(404);
  });
});
