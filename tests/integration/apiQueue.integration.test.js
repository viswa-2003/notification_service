const request = require('supertest');
const app = require('../../src/api/app');
const amqp = require('amqplib');

describe('API → Queue Integration', () => {

  test('POST /notifications publishes a message', async () => {
    const conn = await amqp.connect(process.env.RABBITMQ_URL);
    const ch = await conn.createChannel();
    await ch.assertQueue(process.env.QUEUE_NAME, { durable: true });

    await request(app).post('/notifications').send({
      type: 'email',
      recipient_id: 'user@example.com',
      message_payload: { template_id: 'WELCOME_EMAIL' }
    });

    const msg = await ch.get(process.env.QUEUE_NAME);
    expect(msg).not.toBe(null);

    ch.ack(msg);
    await ch.close();
    await conn.close();
  });

});
