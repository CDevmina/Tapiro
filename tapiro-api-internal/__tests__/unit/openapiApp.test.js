process.env.NODE_ENV = 'test';
const path = require('path');
const request = require('supertest');

jest.mock('../../service/UserProfileService', () => ({
  getUserProfile: jest.fn(),
  updateUserProfile: jest.fn(),
  deleteUserProfile: jest.fn(),
  getRecentUserData: jest.fn(),
}));

const { respondWithCode } = require('../../utils/writer');
const UserProfile = require('../../service/UserProfileService');
const { createApp } = require('../../lib/openapiApp');

// Stand-in for checkJwtAndScope: "user-token" has user scopes, anything else fails
const oauth2 = jest.fn(async (req, scopes) => {
  if (req.headers.authorization !== 'Bearer user-token') throw new Error('bad token');
  if (scopes.some((s) => !s.startsWith('user:'))) throw new Error('Insufficient scopes');
  req.user = { sub: 'auth0|1' };
  return true;
});

const app = createApp({
  specPath: path.join(__dirname, '../../api/openapi.yaml'),
  controllersDir: path.join(__dirname, '../../controllers'),
  securityHandlers: { oauth2 },
});

beforeEach(() => jest.clearAllMocks());

test('authenticated GET reaches the controller with req.user set', async () => {
  UserProfile.getUserProfile.mockResolvedValue(respondWithCode(200, { username: 'demo' }));
  const res = await request(app).get('/users/profile').set('Authorization', 'Bearer user-token');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ username: 'demo' });
  expect(UserProfile.getUserProfile.mock.calls[0][0].user.sub).toBe('auth0|1');
});

test('no token means 401 and the controller never runs', async () => {
  const res = await request(app).get('/users/profile');
  expect(res.status).toBe(401);
  expect(UserProfile.getUserProfile).not.toHaveBeenCalled();
});

test('query params are coerced to the spec types and passed in order', async () => {
  UserProfile.getRecentUserData.mockResolvedValue(respondWithCode(200, []));
  const res = await request(app)
    .get('/users/data/recent?limit=5&page=2&dataType=search')
    .set('Authorization', 'Bearer user-token');
  expect(res.status).toBe(200);
  const args = UserProfile.getRecentUserData.mock.calls[0];
  expect(args[1]).toBe(5);
  expect(args[2]).toBe(2);
  expect(args[3]).toBe('search');
});

test('PUT body is passed to the service', async () => {
  UserProfile.updateUserProfile.mockResolvedValue(respondWithCode(200, {}));
  const res = await request(app)
    .put('/users/profile')
    .set('Authorization', 'Bearer user-token')
    .send({ username: 'newname' });
  expect(res.status).toBe(200);
  expect(UserProfile.updateUserProfile.mock.calls[0][1]).toMatchObject({ username: 'newname' });
});
