const cache = require('../../src/worker/services/cacheService');

describe('Cache Service', () => {

  test('stores and retrieves values', async () => {
    const key = 'test:key';
    const value = { a: 1 };

    await cache.set(key, value, 60);
    const result = await cache.get(key);

    expect(result).toEqual(value);
  });

});
