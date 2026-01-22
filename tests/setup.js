const amqp = require('amqplib');
const Redis = require('ioredis');

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

async function waitForRabbitMQ(url, retries = 15) {
  for (let i = 1; i <= retries; i++) {
    try {
      const conn = await amqp.connect(url);
      const ch = await conn.createChannel();

      await ch.assertQueue(process.env.QUEUE_NAME, { durable: true });
      await ch.assertQueue(`${process.env.QUEUE_NAME}.retry`, { durable: true });
      await ch.assertQueue(`${process.env.QUEUE_NAME}.dlq`, { durable: true });

      await ch.close();
      await conn.close();

      console.log('✅ RabbitMQ is ready');
      return;
    } catch (err) {
      console.log(`⏳ Waiting for RabbitMQ (${i}/${retries})...`);
      await sleep(2000);
    }
  }

  throw new Error('❌ RabbitMQ not reachable after retries');
}

async function waitForRedis(host, port, retries = 15) {
  for (let i = 1; i <= retries; i++) {
    let redis;

    try {
      redis = new Redis({
        host,
        port,
        family: 4,                 // 👈 FORCE IPv4
        connectTimeout: 3000,
        maxRetriesPerRequest: 0,
        enableOfflineQueue: false,
        lazyConnect: true,
        retryStrategy: () => null
      });

      await redis.connect();
      await redis.ping();
      await redis.quit();

      console.log('✅ Redis is ready');
      return;
    } catch (err) {
      console.log(`⏳ Waiting for Redis (${i}/${retries})...`);
      if (redis) {
        try { redis.disconnect(); } catch {}
      }
      await sleep(2000);
    }
  }

  throw new Error('❌ Redis not reachable after retries');
}


module.exports = async () => {
  const rabbitUrl = process.env.RABBITMQ_URL;
  const redisHost = process.env.REDIS_HOST;
  const redisPort = process.env.REDIS_PORT || 6379;

  await waitForRabbitMQ(rabbitUrl);
  await waitForRedis(redisHost, redisPort);
};
