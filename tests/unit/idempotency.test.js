const cache = require('../../src/worker/services/cacheService');

describe('Idempotency Logic', () => {

  test('marks request as processed', async () => {
    const id = 'test-id-123';
    await cache.markProcessed(id);
    const exists = await cache.isProcessed(id);

    expect(exists).toBe(1);
  });

});
