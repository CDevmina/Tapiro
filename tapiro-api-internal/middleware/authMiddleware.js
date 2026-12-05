const { verifyAccessToken, resolveUser, assertScopes } = require('../utils/authUtil');

/**
 * Extract token from authorization header
 */
const extractToken = (req) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new Error('No token provided');
  }
  return token;
};

/**
 * OpenAPI security handler: verify the JWT locally, attach the user and
 * check the scopes the endpoint needs.
 */
const checkJwtAndScope = async (req, scopes) => {
  try {
    const token = extractToken(req);
    const payload = await verifyAccessToken(req);
    req.user = await resolveUser(token, payload);
    assertScopes(req.user, scopes);
    return true;
  } catch (error) {
    console.error('Authorization check failed:', error.message);
    throw error;
  }
};

module.exports = { checkJwtAndScope };
