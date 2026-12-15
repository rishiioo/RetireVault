// documents.test.js
import supertest from 'supertest';
import { createApp } from '../src/app.js';

let app;
beforeAll(async () => {
  app = createApp();
});

describe('Documents API', () => {
  it('should list documents', async () => {
    const res = await supertest(app)
      .get('/api/v1/documents');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('DOCUMENTS_LIST');
  });

  it('should upload document', async () => {
    const res = await supertest(app)
      .post('/api/v1/documents/upload');
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('DOCUMENT_UPLOADED');
  });

  it('should download document', async () => {
    const res = await supertest(app)
      .get('/api/v1/documents/fake-id/download');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('DOCUMENT_DOWNLOAD');
  });
});
