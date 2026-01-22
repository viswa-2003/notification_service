const amqp = require('amqplib');

describe('Worker Consumption', () => {
  test('worker processes queued message', async () => {
    const conn = await amqp.connect(process.env.RABBITMQ_URL);
    const ch = await conn.createChannel();

    const msg = {
      request_id: 'test-123',
      correlation_id: 'test-123',
      type: 'email',
      recipient_id: 'user@example.com',
      message_payload: { template_id: 'WELCOME_EMAIL' }
    };

    await ch.sendToQueue(
      process.env.QUEUE_NAME,
      Buffer.from(JSON.stringify(msg)),
      { persistent: true }
    );

    // Wait up to 10s for worker to consume
    let consumed = false;
    for (let i = 0; i < 10; i++) {
      await new Promise(r => setTimeout(r, 1000));
      const check = await ch.get(process.env.QUEUE_NAME);
      if (!check) {
        consumed = true;
        break;
      }
    }

    expect(consumed).toBe(true);

    await ch.close();
    await conn.close();
  }, 15000);
});
