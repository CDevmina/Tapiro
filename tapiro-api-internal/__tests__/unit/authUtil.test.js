jest.mock('../../utils/redisUtil', () => ({ getCache: jest.fn(), setCache: jest.fn() }));
jest.mock('axios');

const axios = require('axios');
const { getCache, setCache } = require('../../utils/redisUtil');
const {
  ROLES_CLAIM,
  resolveUser,
  assertScopes,
  getVerifiedProfile,
  ttlForToken,
} = require('../../utils/authUtil');

const FAKE_TOKEN = 'fake.test.token';

beforeEach(() => {
  jest.clearAllMocks();
  getCache.mockResolvedValue(null);
});

describe('resolveUser', () => {
  test('uses roles from the token claim without calling Auth0', async () => {
    const user = await resolveUser(FAKE_TOKEN, { sub: 'auth0|1', [ROLES_CLAIM]: ['user'] });
    expect(user).toEqual({ sub: 'auth0|1', [ROLES_CLAIM]: ['user'], scope: undefined });
    expect(axios.get).not.toHaveBeenCalled();
  });

  test('falls back to /userinfo and caches under a hash, not the token', async () => {
    axios.get.mockResolvedValue({ data: { sub: 'auth0|1', [ROLES_CLAIM]: ['store'] } });
    const user = await resolveUser(FAKE_TOKEN, { sub: 'auth0|1' });
    expect(user[ROLES_CLAIM]).toEqual(['store']);
    const cacheKey = setCache.mock.calls[0][0];
    expect(cacheKey).not.toContain(FAKE_TOKEN);
  });

  test('rejects a /userinfo profile for a different subject', async () => {
    axios.get.mockResolvedValue({ data: { sub: 'auth0|other' } });
    await expect(resolveUser(FAKE_TOKEN, { sub: 'auth0|1' })).rejects.toThrow('does not match');
  });
});

describe('assertScopes', () => {
  const store = { [ROLES_CLAIM]: ['store'] };

  test('passes when roles grant every scope', () => {
    expect(assertScopes(store, ['store:read', 'store:write'])).toBe(true);
  });

  test('throws and names what is missing', () => {
    expect(() => assertScopes(store, ['store:read', 'user:read'])).toThrow('Missing: user:read');
  });

  test('a user with no roles only passes endpoints that need no scopes', () => {
    expect(assertScopes({ sub: 'x' }, [])).toBe(true);
    expect(() => assertScopes({ sub: 'x' }, ['user:read'])).toThrow();
  });
});

describe('getVerifiedProfile', () => {
  const req = { headers: { authorization: `Bearer ${FAKE_TOKEN}` }, user: { sub: 'auth0|1' } };

  test('returns the profile when the email is verified', async () => {
    axios.get.mockResolvedValue({ data: { sub: 'auth0|1', email: 'a@example.test', email_verified: true } });
    await expect(getVerifiedProfile(req)).resolves.toMatchObject({ email: 'a@example.test' });
  });

  test('refuses an unverified email', async () => {
    axios.get.mockResolvedValue({ data: { sub: 'auth0|1', email: 'a@example.test', email_verified: false } });
    await expect(getVerifiedProfile(req)).rejects.toMatchObject({ code: 'EMAIL_NOT_VERIFIED' });
  });
});

describe('ttlForToken', () => {
  test('never outlives the token', () => {
    const exp = Math.floor(Date.now() / 1000) + 120;
    expect(ttlForToken({ exp })).toBeLessThanOrEqual(120);
    expect(ttlForToken({ exp: 1 })).toBe(1);
  });
});
