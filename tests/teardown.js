const amqp = require('amqplib');
const Redis = require('ioredis');

module.exports = async () => {
  try {
    // --- RabbitMQ cleanup ---
    const conn = await amqp.connect(process.env.RABBITMQ_URL);
    const ch = await conn.createChannel();

    await ch.purgeQueue(process.env.QUEUE_NAME);
    await ch.purgeQueue(`${process.env.QUEUE_NAME}.retry`);
    await ch.purgeQueue(`${process.env.QUEUE_NAME}.dlq`);

    await ch.close();
    await conn.close();

    // --- Redis cleanup ---
    const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT || 6379,
  family: 4,                 // 👈 FORCE IPv4
  maxRetriesPerRequest: 0,
  enableOfflineQueue: false,
  retryStrategy: () => null
});


    await redis.flushall();
    await redis.quit();

    console.log('🧹 Test cleanup completed');
  } catch (err) {
    console.warn('⚠️ Teardown warning:', err.message);
  }
};
