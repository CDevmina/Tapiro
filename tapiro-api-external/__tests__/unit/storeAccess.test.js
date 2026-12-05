jest.mock('../../utils/mongoUtil', () => ({ getDB: jest.fn() }));
jest.mock('../../utils/redisUtil', () => ({
  getCache: jest.fn().mockResolvedValue(null),
  setCache: jest.fn(),
  invalidateCache: jest.fn(),
}));
jest.mock('../../clients/AIService', () => ({ processUserData: jest.fn().mockResolvedValue({}) }));

const { getDB } = require('../../utils/mongoUtil');
const {
  checkStoreAccess,
  getUserPreferences,
  submitUserData,
  NO_CONSENT_MESSAGE,
} = require('../../service/StoreOperationsService');

const STORE = '64b7f0c2a1b2c3d4e5f60718';
const DEMO_STORE = '64b7f0c2a1b2c3d4e5f60719';

function fakeDb(user) {
  const updateOne = jest.fn();
  const insertOne = jest.fn().mockResolvedValue({ insertedId: { toString: () => 'sub1' } });
  const db = {
    collection: (name) => ({
      findOne: jest.fn(async (q) => {
        if (name === 'users') return user;
        if (name === 'stores') return { isDemo: q._id.toString() === DEMO_STORE };
        return null;
      }),
      updateOne,
      insertOne,
    }),
  };
  return { db, updateOne, insertOne };
}

const user = (privacy, extra = {}) => ({
  _id: 'u1',
  email: 'a@example.test',
  preferences: [{ category: '105', score: 0.8 }],
  privacySettings: { dataSharingConsent: true, optInStores: [], optOutStores: [], ...privacy },
  ...extra,
});

describe('checkStoreAccess', () => {
  test('allows a store the user opted in to', async () => {
    const { db } = fakeDb(user({ optInStores: [STORE] }));
    expect((await checkStoreAccess(db, STORE, 'a@example.test')).user).toBeDefined();
  });

  test.each([
    ['no such user', null],
    ['sharing switched off', user({ dataSharingConsent: false, optInStores: [STORE] })],
    ['never opted in to this store', user({})],
    ['opted out of this store', user({ optInStores: [STORE], optOutStores: [STORE] })],
  ])('denies with the same 403 when %s', async (_label, u) => {
    const { db } = fakeDb(u);
    const { response } = await checkStoreAccess(db, STORE, 'a@example.test');
    expect(response.code).toBe(403);
    expect(response.payload.message).toBe(NO_CONSENT_MESSAGE);
  });

  test('the demo store can only reach demo users', async () => {
    const real = fakeDb(user({ optInStores: [DEMO_STORE] }));
    expect((await checkStoreAccess(real.db, DEMO_STORE, 'a@example.test')).response.code).toBe(403);
    const demo = fakeDb(user({ optInStores: [DEMO_STORE] }, { isDemo: true }));
    expect((await checkStoreAccess(demo.db, DEMO_STORE, 'a@example.test')).user).toBeDefined();
  });
});

describe('store endpoints no longer opt users in on their own', () => {
  const req = { storeId: STORE, headers: {} };

  test('reading preferences without consent returns 403 and changes nothing', async () => {
    const { db, updateOne, insertOne } = fakeDb(user({}));
    getDB.mockReturnValue(db);
    const res = await getUserPreferences(req, 'a@example.test');
    expect(res.code).toBe(403);
    expect(updateOne).not.toHaveBeenCalled();
    expect(insertOne).not.toHaveBeenCalled();
  });

  test('submitting data without consent returns 403 and stores nothing', async () => {
    const { db, updateOne, insertOne } = fakeDb(user({}));
    getDB.mockReturnValue(db);
    const res = await submitUserData(req, { email: 'a@example.test', dataType: 'search', entries: [] });
    expect(res.code).toBe(403);
    expect(updateOne).not.toHaveBeenCalled();
    expect(insertOne).not.toHaveBeenCalled();
  });

  test('an opted-in store gets preferences and the read is logged', async () => {
    const { db, updateOne, insertOne } = fakeDb(user({ optInStores: [STORE] }));
    getDB.mockReturnValue(db);
    const res = await getUserPreferences(req, 'a@example.test');
    expect(res.code).toBe(200);
    expect(res.payload.preferences).toHaveLength(1);
    expect(insertOne).toHaveBeenCalledTimes(1);
    expect(updateOne).not.toHaveBeenCalled();
  });
});

describe('getCurrentStore', () => {
  const { getCurrentStore } = require('../../service/StoreOperationsService');

  test('returns the key owner and a connect link', async () => {
    process.env.TAPIRO_WEB_URL = 'https://tapiro.example.test/';
    getDB.mockReturnValue({ collection: () => ({ findOne: jest.fn().mockResolvedValue({ name: 'Mercato' }) }) });
    const res = await getCurrentStore({ storeId: STORE });
    expect(res.code).toBe(200);
    expect(res.payload).toEqual({
      storeId: STORE,
      name: 'Mercato',
      connectUrl: `https://tapiro.example.test/connect/${STORE}`,
    });
  });
});
