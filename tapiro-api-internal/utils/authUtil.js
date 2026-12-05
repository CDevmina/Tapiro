const crypto = require('crypto');
const axios = require('axios');
const { auth } = require('express-oauth2-jwt-bearer');
const { setCache, getCache } = require('./redisUtil');
const { CACHE_TTL, CACHE_KEYS } = require('./cacheConfig');

const ROLES_CLAIM = 'https://tapiro.com/roles';

/**
 * Role to permission mappings
 */
const ROLE_PERMISSIONS = {
  user: ['user:read', 'user:write'],
  store: ['store:read', 'store:write'],
  admin: ['admin:read', 'admin:write', 'user:read', 'user:write', 'store:read', 'store:write'],
};

// Checks the access token's signature (against Auth0's JWKS, which the
// library fetches once and caches), issuer, audience and expiry locally.
// Built lazily so tests and tools can load this file without Auth0 env vars.
let jwtCheck;
function getJwtCheck() {
  if (!jwtCheck) {
    if (!process.env.AUTH0_ISSUER_BASE_URL || !process.env.AUTH0_AUDIENCE) {
      throw new Error('AUTH0_ISSUER_BASE_URL and AUTH0_AUDIENCE must be set');
    }
    jwtCheck = auth({
      issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
      audience: process.env.AUTH0_AUDIENCE,
      tokenSigningAlg: 'RS256',
    });
  }
  return jwtCheck;
}

/**
 * Verify the request's bearer token. Resolves with the token payload.
 */
function verifyAccessToken(req) {
  return new Promise((resolve, reject) => {
    getJwtCheck()(req, {}, (err) => {
      if (err) return reject(new Error(`Invalid access token: ${err.message}`));
      return resolve(req.auth.payload);
    });
  });
}

const tokenCacheKey = (token) =>
  `${CACHE_KEYS.USER_DATA}tok:${crypto.createHash('sha256').update(token).digest('hex')}`;

/**
 * Seconds until the token expires, capped at the normal user-data TTL, so a
 * cached profile never outlives the token it came from.
 */
function ttlForToken(payload) {
  const left = payload?.exp ? payload.exp - Math.floor(Date.now() / 1000) : CACHE_TTL.USER_DATA;
  return Math.max(1, Math.min(left, CACHE_TTL.USER_DATA));
}

/**
 * Get the user's Auth0 profile (email, email_verified, phone, roles) from
 * /userinfo. Cached under a hash of the token, never the raw token.
 * @param {string} token - Access token
 * @param {object} [payload] - Verified token payload, used to bound the cache TTL
 */
async function getUserData(token, payload) {
  if (!token) {
    throw new Error('No token provided');
  }

  const cacheKey = tokenCacheKey(token);
  const cachedData = await getCache(cacheKey);
  if (cachedData) {
    try {
      return JSON.parse(cachedData);
    } catch (e) {
      // Invalid cache format, fall through to Auth0
    }
  }

  try {
    const { data: userData } = await axios.get(`${process.env.AUTH0_ISSUER_BASE_URL}/userinfo`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    await setCache(cacheKey, JSON.stringify(userData), { EX: ttlForToken(payload) });
    return userData;
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    throw new Error(`Token validation failed: ${message}`);
  }
}

/**
 * Build the request's user from a verified token. Roles come from the token's
 * custom claim when the Auth0 action puts them there; otherwise we fall back
 * to /userinfo once per token.
 */
async function resolveUser(token, payload) {
  if (Array.isArray(payload[ROLES_CLAIM])) {
    return { sub: payload.sub, [ROLES_CLAIM]: payload[ROLES_CLAIM], scope: payload.scope };
  }
  const profile = await getUserData(token, payload);
  if (profile.sub !== payload.sub) {
    throw new Error('Token subject does not match the user profile');
  }
  return profile;
}

/**
 * Scopes a user gets from their roles plus any granted directly on the token.
 */
function scopesFor(user) {
  const roles = user[ROLES_CLAIM] || [];
  const scopes = [
    ...roles.flatMap((role) => ROLE_PERMISSIONS[role] || []),
    ...(user.scope ? user.scope.split(' ') : []),
  ];
  return [...new Set(scopes)];
}

/**
 * Throw unless the user holds every required scope.
 */
function assertScopes(user, requiredScopes) {
  if (!requiredScopes || requiredScopes.length === 0) return true;
  const available = scopesFor(user);
  const missing = requiredScopes.filter((scope) => !available.includes(scope));
  if (missing.length > 0) {
    throw new Error(`Insufficient scopes. Missing: ${missing.join(', ')}`);
  }
  return true;
}

/**
 * Full Auth0 profile for services that need email or phone (registration).
 * Refuses unverified emails: stores match users by email, so an unverified
 * address would let someone claim another person's identity.
 */
async function getVerifiedProfile(req) {
  const token = req.headers.authorization?.split(' ')[1];
  const profile = await getUserData(token, req.auth?.payload);
  if (req.user?.sub && profile.sub !== req.user.sub) {
    throw new Error('Token subject does not match the user profile');
  }
  if (!profile.email || profile.email_verified !== true) {
    const err = new Error('Please verify your email address before registering');
    err.code = 'EMAIL_NOT_VERIFIED';
    throw err;
  }
  return profile;
}

module.exports = {
  ROLES_CLAIM,
  ROLE_PERMISSIONS,
  verifyAccessToken,
  getUserData,
  resolveUser,
  scopesFor,
  assertScopes,
  getVerifiedProfile,
  ttlForToken,
};
