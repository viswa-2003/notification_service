const { submit } = require('../services/notificationService');
const { v4: uuidv4 } = require('uuid');

exports.submitNotification = async (req, res) => {
  try {
    const { type, recipient_id, message_payload } = req.body;

    // --- strict validation ---
    if (!['email', 'sms', 'push'].includes(type)) {
      return res.status(400).json({ error: 'Invalid type. Must be email | sms | push' });
    }

    if (!recipient_id || typeof recipient_id !== 'string') {
      return res.status(400).json({ error: 'recipient_id is required and must be a string' });
    }

    if (!message_payload || typeof message_payload !== 'object') {
      return res.status(400).json({ error: 'message_payload is required and must be an object' });
    }

    if (Object.keys(message_payload).length === 0) {
      return res.status(400).json({ error: 'message_payload cannot be empty' });
    }

    if (!message_payload.template_id) {
      return res.status(400).json({ error: 'template_id is required in message_payload' });
    }

    const request_id = uuidv4();

    await submit({ ...req.body, request_id });

    res.status(202).json({
      status: 'Notification request queued',
      request_id
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.invalidateCache = async (req, res) => {
  const Redis = require('ioredis');
  const redis = new Redis({ host: process.env.REDIS_HOST });

  if (req.body.key) await redis.del(req.body.key);
  else await redis.flushall();

  res.json({ status: 'Cache invalidation successful' });
};
