const cache = require('../../src/worker/services/cacheService');

describe('Cache Integration', () => {

  test('templates are loaded into Redis', async () => {
    const templates = await cache.get('templates');
    expect(Array.isArray(templates)).toBe(true);
    expect(templates.length).toBeGreaterThan(0);
  });

});
