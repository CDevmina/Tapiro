const { getDB } = require('../utils/mongoUtil');
const { respondWithCode } = require('../utils/writer');
const { setCache, getCache, invalidateCache } = require('../utils/redisUtil');
const { CACHE_TTL, CACHE_KEYS } = require('../utils/cacheConfig');
const AIService = require('../clients/AIService');

const NO_CONSENT_MESSAGE = 'No consent: this user has not allowed your store to access their data';

/**
 * Decide whether a store may read or write a user's data.
 *
 * Default deny: the user must have data sharing on AND have opted in to this
 * specific store. Every refusal, including "no such user", returns the same
 * 403 so a store can't use this API to find out who has a Tapiro account.
 *
 * The public demo store's API key ships in the demo site's JavaScript, so it
 * may only ever touch demo users.
 *
 * Returns { user } when access is allowed, or { response } to send back.
 */
async function checkStoreAccess(db, storeId, email) {
  const { ObjectId } = require('mongodb');
  const denied = { response: respondWithCode(403, { code: 403, message: NO_CONSENT_MESSAGE }) };

  const user = await db.collection('users').findOne({ email });
  if (!user) return denied;

  if (!user.isDemo && ObjectId.isValid(storeId)) {
    const store = await db.collection('stores').findOne(
      { _id: new ObjectId(storeId) },
      { projection: { isDemo: 1 } },
    );
    if (store && store.isDemo) return denied;
  }

  const privacy = user.privacySettings || {};
  if (!privacy.dataSharingConsent) return denied;
  if ((privacy.optOutStores || []).includes(storeId)) return denied;
  if (!(privacy.optInStores || []).includes(storeId)) return denied;

  return { user };
}

/**
 * Get user preferences for targeted advertising
 * Used by stores via API key authentication
 */
exports.checkStoreAccess = checkStoreAccess;
exports.NO_CONSENT_MESSAGE = NO_CONSENT_MESSAGE;

exports.getUserPreferences = async function (req, userId) {
  try {
    // Validate storeId is set by the API key middleware
    if (!req.storeId) {
      return respondWithCode(401, {
        code: 401,
        message: 'Invalid API key',
      });
    }

    const db = getDB();

    // Try cache first using preference-specific cache key with constants
    const cacheKey = `${CACHE_KEYS.STORE_PREFERENCES}${userId}:${req.storeId}`;
    const cachedPrefs = await getCache(cacheKey);
    
    const access = await checkStoreAccess(db, req.storeId, userId);
    if (access.response) return access.response;
    const { user } = access;

    // Log preference access event regardless of cache hit/miss
    await db.collection('userData').insertOne({
      userId: user._id,
      storeId: req.storeId,
      email: userId,
      dataType: 'preference_access', // New data type for preference access
      entries: [{ timestamp: new Date() }], // Simplified entry structure for preference access
      metadata: {
        source: req.keyId ? `api-key:${req.keyId}` : 'api',
        userAgent: req.headers['user-agent'] || 'unknown',
      },
      processedStatus: 'processed', // No need for AI processing for preference access
      timestamp: new Date(),
    });

    // Return cached response if available
    if (cachedPrefs) {
      return respondWithCode(200, JSON.parse(cachedPrefs));
    }

    // Prepare user preferences
    const preferences = {
      userId: user._id.toString(),
      preferences: user.preferences || [],
      updatedAt: user.updatedAt || new Date(),
    };

    // Cache the preferences with standardized TTL
    await setCache(cacheKey, JSON.stringify(preferences), { EX: CACHE_TTL.USER_DATA });

    return respondWithCode(200, preferences);
  } catch (error) {
    console.error('Get user preferences failed:', error);
    return respondWithCode(500, { code: 500, message: 'Internal server error' });
  }
};

/**
 * Submit user data for analysis
 * Used by stores via API key authentication
 */
exports.submitUserData = async function (req, body) {
  try {
    // Validate storeId is set by the API key middleware
    if (!req.storeId) {
      return respondWithCode(401, {
        code: 401,
        message: 'Invalid API key',
      });
    }

    const db = getDB();
    const { email, dataType, entries, metadata } = body;

    if (!Array.isArray(entries)) {
      return respondWithCode(400, {
        code: 400,
        message: 'Entries must be an array',
      });
    }

    // Only validate dataType
    if (dataType !== 'purchase' && dataType !== 'search') {
      return respondWithCode(400, {
        code: 400,
        message: 'dataType must be either "purchase" or "search"',
      });
    }

    const access = await checkStoreAccess(db, req.storeId, email);
    if (access.response) return access.response;
    const { user } = access;

    // Process entries to ensure proper data types
    const processedEntries = entries.map((entry) => {
      // Convert entry timestamp to Date object
      const processedEntry = {
        ...entry,
        timestamp: entry.timestamp instanceof Date ? entry.timestamp : new Date(entry.timestamp),
      };

      // Handle purchase entries
      if (dataType === 'purchase' && processedEntry.items) {
        processedEntry.items = processedEntry.items.map((item) => ({
          ...item,
          // Ensure quantity is an integer
          quantity: item.quantity ? parseInt(item.quantity) : 1,
          // Ensure price is a double/float
          price: item.price ? parseFloat(item.price) : undefined,
        }));
      }

      // Handle search entries
      if (dataType === 'search') {
        // Ensure results is an integer if present
        if (processedEntry.results) {
          processedEntry.results = parseInt(processedEntry.results);
        }
      }

      return processedEntry;
    });

    // Store data with audit fields included and properly typed data
    const result = await db.collection('userData').insertOne({
      userId: user._id, // Already an ObjectId from MongoDB
      storeId: req.storeId,
      email,
      dataType,
      entries: processedEntries, // Use the processed entries
      metadata,
      processedStatus: 'pending',
      timestamp: new Date(),
    });

    const insertedId = result.insertedId; // Get the ID of the inserted document

    // Invalidate the preferences cache
    // Use 'email' for STORE_PREFERENCES key to match how it's set in getUserPreferences
    await invalidateCache(`${CACHE_KEYS.STORE_PREFERENCES}${email}:${req.storeId}`);
    await invalidateCache(`${CACHE_KEYS.PREFERENCES}${user.auth0Id}`);

    // Call AI service but DO NOT await it.
    // Fire-and-forget:
    AIService.processUserData({
      email,
      data_type: dataType,
      entries, // Send original entries as AI service might have its own processing
      metadata: {
        ...metadata,
        storeId: req.storeId,
        userId: user._id.toString(),
        submissionId: insertedId.toString(), // Pass the userData document ID
        timestamp: new Date(),
      },
    }).then(aiResponse => {
      // Successfully queued with AI service.
      // Optionally, update the userData document status if AI service confirms receipt,
      // but this happens in the background.
      // For now, the ML service handles updating its own status or the userData status.
      console.log(`AI processing initiated for submission ${insertedId.toString()}: ${aiResponse.status}`);
    }).catch(async aiError => {
      // AI service call failed even to initiate.
      // Mark the specific userData entry as 'failed' to indicate an issue with AI queuing.
      console.error(`AI service initiation failed for submission ${insertedId.toString()}:`, aiError);
      try {
        await db.collection('userData').updateOne(
          { _id: insertedId },
          { $set: { processedStatus: 'ai_submission_failed' } } // New status
        );
      } catch (updateError) {
        console.error(`Failed to mark userData ${insertedId.toString()} as ai_submission_failed:`, updateError);
      }
    });

    // Return 202 Accepted immediately
    return respondWithCode(202, {
      message: 'Data accepted for processing',
      submissionId: insertedId.toString(),
    });

  } catch (error) {
    console.error('Submit user data failed:', error);
    // Ensure a 500 is returned for unexpected errors during the synchronous part
    if (error.code && error.message) { // If it's already a respondWithCode structure
        return error;
    }
    return respondWithCode(500, { code: 500, message: 'Internal server error' });
  }
};

/**
 * Get the store that owns the calling API key, with its Connect link
 */
exports.getCurrentStore = async function (req) {
  try {
    const { ObjectId } = require('mongodb');
    if (!req.storeId || !ObjectId.isValid(req.storeId)) {
      return respondWithCode(401, { code: 401, message: 'Invalid API key' });
    }
    const store = await getDB()
      .collection('stores')
      .findOne({ _id: new ObjectId(req.storeId) }, { projection: { name: 1 } });
    if (!store) {
      return respondWithCode(401, { code: 401, message: 'Invalid API key' });
    }
    const web = (process.env.TAPIRO_WEB_URL || '').replace(/\/+$/, '');
    return respondWithCode(200, {
      storeId: req.storeId,
      name: store.name,
      connectUrl: web ? `${web}/connect/${req.storeId}` : null,
    });
  } catch (error) {
    console.error('Get current store failed:', error);
    return respondWithCode(500, { code: 500, message: 'Internal server error' });
  }
};
