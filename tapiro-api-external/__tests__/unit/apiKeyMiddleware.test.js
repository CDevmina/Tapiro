const crypto = require('crypto');

jest.mock('../../utils/mongoUtil', () => ({ getDB: jest.fn() }));
jest.mock('../../utils/redisUtil', () => ({
  getCache: jest.fn(),
  setCache: jest.fn(),
  invalidateCache: jest.fn(),
}));

const { getCache, setCache } = require('../../utils/redisUtil');
const { getDB } = require('../../utils/mongoUtil');
const { validateApiKey, hashesMatch } = require('../../middleware/apiKeyMiddleware');

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

describe('hashesMatch', () => {
  test('true for equal digests, false otherwise', () => {
    expect(hashesMatch(sha256('a'), sha256('a'))).toBe(true);
    expect(hashesMatch(sha256('a'), sha256('b'))).toBe(false);
    expect(hashesMatch(sha256('a'), 'short')).toBe(false);
    expect(hashesMatch(undefined, sha256('a'))).toBe(false);
  });
});

describe('validateApiKey', () => {
  const rawKey = 'fake0000test-key-not-real';
  const insertOne = jest.fn().mockResolvedValue({});

  beforeEach(() => {
    jest.clearAllMocks();
    getCache.mockResolvedValue(null);
    getDB.mockReturnValue({
      collection: (name) =>
        name === 'stores'
          ? {
              findOne: jest.fn().mockResolvedValue({
                _id: { toString: () => 'store1' },
                apiKeys: [
                  { keyId: 'k1', prefix: rawKey.slice(0, 8), status: 'active', hashedKey: sha256(rawKey) },
                ],
              }),
            }
          : { insertOne },
    });
  });

  test('accepts a valid key and caches it under its hash, never the raw key', async () => {
    const req = { headers: { 'x-api-key': rawKey }, method: 'GET', url: '/x' };
    await expect(validateApiKey(req)).resolves.toBe(true);
    expect(req.storeId).toBe('store1');
    const cacheKey = setCache.mock.calls[0][0];
    expect(cacheKey).toContain(sha256(rawKey));
    expect(cacheKey).not.toContain(rawKey);
  });

  test('rejects a key whose hash does not match', async () => {
    const req = { headers: { 'x-api-key': `${rawKey.slice(0, 8)}-wrong` }, method: 'GET', url: '/x' };
    await expect(validateApiKey(req)).rejects.toThrow('hash mismatch');
  });
});
