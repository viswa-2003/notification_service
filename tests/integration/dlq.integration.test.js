const amqp = require('amqplib');

describe('DLQ Integration', () => {
  test('message moves to DLQ after retries', async () => {
    const conn = await amqp.connect(process.env.RABBITMQ_URL);
    const ch = await conn.createChannel();

    const msg = {
      request_id: 'fail-999',
      correlation_id: 'fail-999',
      type: 'email',
      recipient_id: 'user@example.com',
      message_payload: {
        template_id: 'WELCOME_EMAIL',
        force_fail: true
      }
    };

    await ch.sendToQueue(
      process.env.QUEUE_NAME,
      Buffer.from(JSON.stringify(msg)),
      { persistent: true }
    );

    // Poll DLQ up to 30s
    let dlqMsg = null;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 1000));
      dlqMsg = await ch.get(`${process.env.QUEUE_NAME}.dlq`, { noAck: true });
      if (dlqMsg) break;
    }

    expect(dlqMsg).not.toBe(null);

    await ch.close();
    await conn.close();
  }, 35000);
});
