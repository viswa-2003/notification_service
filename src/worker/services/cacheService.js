const Redis = require('ioredis');
const redis = new Redis({ host: process.env.REDIS_HOST });

exports.get = async (key) => {
  const val = await redis.get(key);
  return val ? JSON.parse(val) : null;
};

exports.set = async (key, value, ttl = 3600) => {
  await redis.set(key, JSON.stringify(value), 'EX', ttl);
};

exports.markProcessed = async (id) => {
  await redis.set(`processed:${id}`, '1', 'EX', 86400);
};

exports.isProcessed = async (id) => {
  return await redis.exists(`processed:${id}`);
};

exports.redis = redis;
