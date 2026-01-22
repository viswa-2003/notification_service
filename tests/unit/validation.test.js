const request = require('supertest');
const app = require('../../src/api/app');

describe('Notification API Validation', () => {

  test('rejects invalid type', async () => {
    const res = await request(app)
      .post('/notifications')
      .send({
        type: 'fax',
        recipient_id: 'user@example.com',
        message_payload: { template_id: 'WELCOME_EMAIL' }
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Invalid type/);
  });

  test('rejects empty message_payload', async () => {
    const res = await request(app)
      .post('/notifications')
      .send({
        type: 'email',
        recipient_id: 'user@example.com',
        message_payload: {}
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/cannot be empty/);
  });

  test('rejects missing template_id', async () => {
    const res = await request(app)
      .post('/notifications')
      .send({
        type: 'email',
        recipient_id: 'user@example.com',
        message_payload: { name: 'John' }
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/template_id is required/);
  });

});
