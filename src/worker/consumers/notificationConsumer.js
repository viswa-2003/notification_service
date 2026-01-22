const amqp = require('amqplib');
const fs = require('fs');
const path = require('path');
const logger = require('../../shared/logger');
const cache = require('../services/cacheService');

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

module.exports = async () => {
  const conn = await amqp.connect(process.env.RABBITMQ_URL);
  const ch = await conn.createChannel();

  const MAIN_QUEUE = process.env.QUEUE_NAME;
  const RETRY_QUEUE = `${MAIN_QUEUE}.retry`;
  const DLQ_QUEUE = `${MAIN_QUEUE}.dlq`;

  // --- Declare queues ---
  await ch.assertQueue(MAIN_QUEUE, { durable: true });
  await ch.assertQueue(RETRY_QUEUE, {
    durable: true,
    arguments: {
      'x-dead-letter-exchange': '',
      'x-dead-letter-routing-key': MAIN_QUEUE
    }
  });

  await ch.assertQueue(DLQ_QUEUE, { durable: true });

  // --- Load templates into cache ---
  const templates = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../../../mock_templates.json'))
  );
  await cache.set('templates', templates);

  ch.consume(MAIN_QUEUE, async (msg) => {
    const data = JSON.parse(msg.content.toString());
    const {
      request_id,
      type,
      recipient_id,
      message_payload,
      correlation_id
    } = data;

    try {
      // --- Idempotency ---
      if (await cache.isProcessed(request_id)) {
        logger.info({ correlation_id, event: 'duplicate_skip' });
        ch.ack(msg);
        return;
      }

      // --- Simulate random failure (10%) ---
     if (message_payload.force_fail === true) {
  throw new Error('Forced failure for DLQ demo');
}


      // --- Fetch templates ---
      const templatesCached = await cache.get('templates');
      const template = templatesCached.find(
        (t) => t.template_id === message_payload.template_id
      );

      if (!template) {
        throw new Error('Template not found in cache');
      }

      // --- Simulate send ---
      logger.info({
        correlation_id,
        level: 'info',
        message: `Sending [${type}] to [${recipient_id}]`,
        payload: template
      });

      await cache.markProcessed(request_id);

      ch.ack(msg);

    } catch (err) {
      const headers = msg.properties.headers || {};
      const retryCount = headers['x-retry-count'] || 0;

      if (retryCount < MAX_RETRIES) {
        const nextRetry = retryCount + 1;
        const delay = BASE_DELAY_MS * Math.pow(2, retryCount);

        logger.warn({
          correlation_id,
          event: 'retry_scheduled',
          retryCount: nextRetry,
          delayMs: delay,
          error: err.message
        });

        ch.sendToQueue(
          RETRY_QUEUE,
          Buffer.from(JSON.stringify(data)),
          {
            headers: {
              'x-retry-count': nextRetry
            },
            expiration: delay.toString(),
            persistent: true
          }
        );

        ch.ack(msg);
      } else {
        logger.error({
          correlation_id,
          event: 'moved_to_dlq',
          error: err.message
        });

        ch.sendToQueue(
          DLQ_QUEUE,
          Buffer.from(JSON.stringify(data)),
          { persistent: true }
        );

        ch.ack(msg);
      }
    }
  });
};
