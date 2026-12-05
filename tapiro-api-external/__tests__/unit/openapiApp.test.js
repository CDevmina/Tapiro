process.env.NODE_ENV = 'test';
const path = require('path');
const request = require('supertest');

jest.mock('../../service/StoreOperationsService', () => ({
  getUserPreferences: jest.fn(),
  submitUserData: jest.fn(),
  getCurrentStore: jest.fn(),
}));
jest.mock('../../service/HealthService', () => ({ healthCheck: jest.fn(), ping: jest.fn() }));

const { respondWithCode } = require('../../utils/writer');
const StoreOps = require('../../service/StoreOperationsService');
const Health = require('../../service/HealthService');
const { createApp } = require('../../lib/openapiApp');

const validKey = jest.fn(async (req) => {
  if (req.headers['x-api-key'] !== 'fake-good-key') throw new Error('Invalid API key');
  req.storeId = 'store1';
  return true;
});

const app = createApp({
  specPath: path.join(__dirname, '../../api/openapi.yaml'),
  controllersDir: path.join(__dirname, '../../controllers'),
  securityHandlers: { apiKey: validKey },
});

beforeEach(() => jest.clearAllMocks());

test('public route reaches its controller', async () => {
  Health.ping.mockResolvedValue(respondWithCode(200, { status: 'ok' }));
  const res = await request(app).get('/ping');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok' });
});

test('path params are passed to the controller in order', async () => {
  StoreOps.getUserPreferences.mockResolvedValue(respondWithCode(200, { preferences: [] }));
  const res = await request(app)
    .get('/users/someone%40example.test/preferences')
    .set('X-API-Key', 'fake-good-key');
  expect(res.status).toBe(200);
  const [req, userId] = StoreOps.getUserPreferences.mock.calls[0];
  expect(userId).toBe('someone@example.test');
  expect(req.storeId).toBe('store1');
});

test('missing or bad API key is rejected before the controller runs', async () => {
  const none = await request(app).get('/users/a%40b.test/preferences');
  const bad = await request(app).get('/users/a%40b.test/preferences').set('X-API-Key', 'nope');
  expect(none.status).toBe(401);
  expect(bad.status).toBe(401);
  expect(StoreOps.getUserPreferences).not.toHaveBeenCalled();
});

test('request bodies are validated against the spec', async () => {
  const res = await request(app)
    .post('/users/data')
    .set('X-API-Key', 'fake-good-key')
    .send({ email: 'not-an-email', dataType: 'purchase', entries: [] });
  expect(res.status).toBe(400);
  expect(StoreOps.submitUserData).not.toHaveBeenCalled();
});

test('a valid body is passed to the controller', async () => {
  StoreOps.submitUserData.mockResolvedValue(respondWithCode(202, { message: 'ok' }));
  const body = { email: 'a@example.test', dataType: 'search', entries: [] };
  const res = await request(app).post('/users/data').set('X-API-Key', 'fake-good-key').send(body);
  expect(res.status).toBe(202);
  expect(StoreOps.submitUserData.mock.calls[0][1]).toMatchObject(body);
});

test('unknown routes 404 and docs are served', async () => {
  expect((await request(app).get('/nope')).status).toBe(404);
  expect((await request(app).get('/docs/')).status).toBe(200);
  expect((await request(app).get('/api-docs')).body.openapi).toBe('3.0.0');
});

test('GET /store is wired to getCurrentStore and needs a key', async () => {
  StoreOps.getCurrentStore.mockResolvedValue(respondWithCode(200, { storeId: 'store1' }));
  expect((await request(app).get('/store')).status).toBe(401);
  const res = await request(app).get('/store').set('X-API-Key', 'fake-good-key');
  expect(res.status).toBe(200);
  expect(res.body.storeId).toBe('store1');
});
