/* eslint-disable no-console */
/**
 * Wipes Tapiro's user data: every user and store account in Mongo and Auth0,
 * all submitted purchase/search history (userData) and API usage logs
 * (apiUsage). The taxonomy is left alone. Run seedDemo.js afterwards.
 *
 * Dry run by default: prints what would be deleted and changes nothing.
 * Pass --delete to actually delete.
 *
 * Required:
 *   MONGODB_URI, DB_NAME (default tapiro)
 *   AUTH0_ISSUER_BASE_URL, AUTH0_M2M_CLIENT_ID, AUTH0_M2M_CLIENT_SECRET
 *     (the M2M app needs read:users and delete:users)
 *
 * Optional:
 *   KEEP_DEMO=1           keep the demo shopper and demo store (default 1)
 *   DEMO_USER_EMAIL       default demo.user@tapiro.demo
 *   DEMO_STORE_EMAIL      default demo.store@tapiro.demo
 */
try { require('dotenv').config(); } catch (e) { /* dotenv is optional */ }
const axios = require('axios');
const { MongoClient } = require('mongodb');

const env = (name, fallback) => {
  const value = process.env[name] || fallback;
  if (value === undefined) throw new Error(`${name} is not set`);
  return value;
};

const DELETE = process.argv.includes('--delete');
const KEEP_DEMO = env('KEEP_DEMO', '1') === '1';
const KEEP_EMAILS = KEEP_DEMO
  ? [env('DEMO_USER_EMAIL', 'demo.user@tapiro.demo'), env('DEMO_STORE_EMAIL', 'demo.store@tapiro.demo')]
  : [];

async function auth0Client() {
  const issuer = env('AUTH0_ISSUER_BASE_URL').replace(/\/$/, '');
  const { data } = await axios.post(`${issuer}/oauth/token`, {
    client_id: env('AUTH0_M2M_CLIENT_ID'),
    client_secret: env('AUTH0_M2M_CLIENT_SECRET'),
    audience: `${issuer}/api/v2/`,
    grant_type: 'client_credentials',
  });
  return axios.create({
    baseURL: `${issuer}/api/v2`,
    headers: { Authorization: `Bearer ${data.access_token}` },
  });
}

async function listAuth0Users(api) {
  const users = [];
  for (let page = 0; ; page += 1) {
    const { data } = await api.get('/users', {
      params: { per_page: 100, page, fields: 'user_id,email', include_fields: true },
    });
    users.push(...data);
    if (data.length < 100) return users;
  }
}

async function main() {
  console.log(DELETE ? 'MODE: DELETE' : 'MODE: dry run (nothing is changed)');
  console.log(KEEP_DEMO ? `Keeping: ${KEEP_EMAILS.join(', ')}` : 'Keeping: nothing (demo accounts go too)');

  const client = new MongoClient(env('MONGODB_URI'));
  await client.connect();
  const db = client.db(env('DB_NAME', 'tapiro'));

  const keepAccounts = { email: { $nin: KEEP_EMAILS } };
  const plan = [
    ['users', keepAccounts],
    ['stores', keepAccounts],
    ['userData', {}],
    ['apiUsage', {}],
  ];
  for (const [name, filter] of plan) {
    const total = await db.collection(name).countDocuments();
    const doomed = await db.collection(name).countDocuments(filter);
    console.log(`Mongo ${name}: ${doomed} of ${total} documents ${DELETE ? 'deleted' : 'would be deleted'}`);
    if (DELETE && doomed > 0) await db.collection(name).deleteMany(filter);
  }
  await client.close();

  const api = await auth0Client();
  const all = await listAuth0Users(api);
  const doomed = all.filter((u) => !KEEP_EMAILS.includes(u.email));
  console.log(`Auth0 users: ${doomed.length} of ${all.length} ${DELETE ? 'deleted' : 'would be deleted'}`);
  for (const u of doomed) {
    console.log(`  - ${u.email || '(no email)'}`);
    if (DELETE) await api.delete(`/users/${encodeURIComponent(u.user_id)}`);
  }

  console.log(DELETE ? 'Done. Run seedDemo.js next.' : 'Dry run finished. Re-run with --delete to apply.');
}

main().catch((err) => {
  console.error(err.response?.data || err);
  process.exit(1);
});
