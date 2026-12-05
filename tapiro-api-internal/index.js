require('dotenv').config();
const path = require('path');
const http = require('http');
const { createApp } = require('./lib/openapiApp');
const cors = require('cors');
const { checkJwtAndScope } = require('./middleware/authMiddleware');
const { connectDB } = require('./utils/mongoUtil');
const { connectRedis } = require('./utils/redisUtil');

const serverPort = process.env.PORT;

// CORS configuration
const corsOptions = {
  origin: [process.env.FRONTEND_URL],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400,
};

const app = createApp({
  specPath: path.join(__dirname, 'api/openapi.yaml'),
  controllersDir: path.join(__dirname, 'controllers'),
  securityHandlers: { oauth2: checkJwtAndScope },
  before: [cors(corsOptions)],
});

// Initialize connections and start the server
connectDB()
  .then(() => connectRedis())
  .then(() => {
    http.createServer(app).listen(serverPort, () => {
      console.log(
        'Your server is listening on port %d (http://localhost:%d)',
        serverPort,
        serverPort,
      );
      console.log('Swagger-ui is available on http://localhost:%d/docs', serverPort);
    });
  })
  .catch((err) => {
    console.error('Startup error:', err);
    // Exit so the container restarts instead of idling without a server
    process.exit(1);
  });

module.exports = app;
