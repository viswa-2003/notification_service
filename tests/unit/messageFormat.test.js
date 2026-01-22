const { v4: uuidv4 } = require('uuid');

describe('Message Formatting', () => {

  test('adds request_id and correlation_id', () => {
    const req = {
      type: 'email',
      recipient_id: 'user@example.com',
      message_payload: { template_id: 'WELCOME_EMAIL' }
    };

    const request_id = uuidv4();
    const msg = { ...req, request_id, correlation_id: request_id };

    expect(msg.request_id).toBeDefined();
    expect(msg.correlation_id).toBe(msg.request_id);
  });

});
