// auth.test.js
import supertest from 'supertest';
import { createApp } from '../src/app.js';

let app;
beforeAll(async () => {
  app = createApp();
});

describe('Auth API', () => {
  it('should register a new user', async () => {
    const res = await supertest(app)
      .post('/api/v1/auth/register')
      .send({ email: 'test@retirevault.test', password: 'Test123!', fullName: 'Test User' });
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('REGISTERED');
  });

  it('should login a user', async () => {
    const res = await supertest(app)
      .post('/api/v1/auth/login')
      .send({ email: 'test@retirevault.test', password: 'Test123!' });
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('LOGGED_IN');
  });

  it('should reject invalid login', async () => {
    const res = await supertest(app)
      .post('/api/v1/auth/login')
      .send({ email: 'test@retirevault.test', password: 'WrongPassword!' });
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_INVALID_CREDENTIALS');
  });

  it('should get user profile', async () => {
    const loginRes = await supertest(app)
      .post('/api/v1/auth/login')
      .send({ email: 'test@retirevault.test', password: 'Test123!' });

    const res = await supertest(app)
      .get('/api/v1/auth/profile')
      .set('Authorization', `Bearer ${loginRes.body.data.accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('PROFILE_READ');
  });

  it('should change password', async () => {
    const loginRes = await supertest(app)
      .post('/api/v1/auth/login')
      .send({ email: 'test@retirevault.test', password: 'Test123!' });

    const res = await supertest(app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${loginRes.body.data.accessToken}`)
      .send({ currentPassword: 'Test123!', newPassword: 'NewPass123!' });
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('PASSWORD_CHANGED');
  });
});
