const amqp = require('amqplib');
const logger = require('../../shared/logger');

exports.submit = async (data) => {
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  const ch = await conn.createChannel();

  await ch.assertQueue(process.env.QUEUE_NAME, { durable: true });

  const message = {
    ...data,
    correlation_id: data.request_id
  };

  ch.sendToQueue(process.env.QUEUE_NAME, Buffer.from(JSON.stringify(message)), {
    persistent: true
  });

  logger.info({ event: 'queued', request_id: data.request_id });

  await ch.close();
  await conn.close();
};
