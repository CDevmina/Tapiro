const crypto = require('crypto');
const http = require('http');
const jwt = require('jsonwebtoken');

const AUDIENCE = 'https://api.tapiro.test';
process.env.AUTH0_AUDIENCE = AUDIENCE;

jest.mock('../../utils/redisUtil', () => ({ getCache: jest.fn(), setCache: jest.fn() }));
const { verifyAccessToken } = require('../../utils/authUtil');

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test-key', alg: 'RS256', use: 'sig' };

// A local stand-in for the Auth0 tenant: it serves only the discovery
// document and the signing key, which is all the verifier fetches.
// verifyAccessToken builds its checker on first use, so setting the issuer
// once the port is known is early enough.
let server;
let ISSUER;
beforeAll(async () => {
  server = http.createServer((req, res) => {
    const routes = {
      '/.well-known/openid-configuration': {
        issuer: ISSUER,
        jwks_uri: `${ISSUER}.well-known/jwks.json`,
      },
      '/.well-known/jwks.json': { keys: [jwk] },
    };
    const body = routes[req.url];
    res.writeHead(body ? 200 : 404, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body || {}));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  ISSUER = `http://127.0.0.1:${server.address().port}/`;
  process.env.AUTH0_ISSUER_BASE_URL = ISSUER.replace(/\/$/, '');
});
afterAll(() => new Promise((resolve) => server.close(resolve)));

const sign = (claims, opts = {}) =>
  jwt.sign({ sub: 'auth0|1', ...claims }, opts.key || privateKey, {
    algorithm: 'RS256',
    keyid: 'test-key',
    issuer: ISSUER,
    audience: AUDIENCE,
    expiresIn: 300,
    ...opts.sign,
  });

// Shaped like an Express request: the library reads the Host header through
// req.get() and builds the request URL from protocol and originalUrl.
const reqWith = (token) => {
  const headers = { authorization: `Bearer ${token}`, host: 'api.tapiro.test' };
  return {
    headers,
    get: (name) => headers[name.toLowerCase()],
    method: 'GET',
    protocol: 'https',
    originalUrl: '/users/me',
    url: '/users/me',
    query: {},
    is: () => false,
  };
};

test('accepts a token signed by the issuer for our audience', async () => {
  const payload = await verifyAccessToken(reqWith(sign({})));
  expect(payload.sub).toBe('auth0|1');
});

test('rejects a token for another audience', async () => {
  await expect(
    verifyAccessToken(reqWith(sign({}, { sign: { audience: 'other' } }))),
  ).rejects.toThrow('Invalid access token');
});

test('rejects a token signed with a different key', async () => {
  const other = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey;
  await expect(verifyAccessToken(reqWith(sign({}, { key: other })))).rejects.toThrow(
    'Invalid access token',
  );
});

test('rejects an expired token', async () => {
  await expect(verifyAccessToken(reqWith(sign({}, { sign: { expiresIn: -10 } })))).rejects.toThrow(
    'Invalid access token',
  );
});
