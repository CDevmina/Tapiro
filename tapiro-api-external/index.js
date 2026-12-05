require('dotenv').config();
const path = require('path');
const http = require('http');
const { createApp } = require('./lib/openapiApp');
const cors = require('cors');
const { validateApiKey } = require('./middleware/apiKeyMiddleware');
const { connectDB } = require('./utils/mongoUtil');
const { connectRedis } = require('./utils/redisUtil');
const { createCorsOptions } = require('./utils/corsUtil');

const serverPort = process.env.PORT || 3001;

const allowedOrigins = process.env.ALLOWED_ORIGINS ? 
  process.env.ALLOWED_ORIGINS.split(',') : 
  [];

// Create CORS options with the whitelist
const corsOptions = createCorsOptions(allowedOrigins);

const app = createApp({
  specPath: path.join(__dirname, 'api/openapi.yaml'),
  controllersDir: path.join(__dirname, 'controllers'),
  securityHandlers: { apiKey: validateApiKey },
  before: [cors(corsOptions)],
});

// Initialize connections and start the server
connectDB()
  .then(() => connectRedis())
  .then(() => {
    http.createServer(app).listen(serverPort, () => {
      console.log(
        'External API server is listening on port %d (http://localhost:%d)',
        serverPort,
        serverPort,
      );
      console.log('Swagger-ui is available on http://localhost:%d/docs', serverPort);
      
      // Log CORS configuration
      console.log(`CORS configuration: ${allowedOrigins.length > 0 ? 
        `Restricted to ${allowedOrigins.join(', ')}` : 
        'Allowing all origins'}`);
    });
  })
  .catch((err) => {
    console.error('Startup error:', err);
    // Exit so the container restarts instead of idling without a server
    process.exit(1);
  });

module.exports = app;