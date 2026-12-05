/**
 * Builds the Express app from the OpenAPI spec. Replaces oas3-tools, which is
 * unmaintained and pinned old, vulnerable versions of body-parser and qs.
 *
 * Kept compatible with how oas3-tools called controllers, so none of them had
 * to change: each operation maps to controllers/<x-swagger-router-controller>.js
 * and the exported function named by its operationId, called as
 * (req, res, next, body?, ...query params, ...path params, ...header params).
 * The body is only passed when it is non-empty, as before.
 */
const fs = require('fs');
const path = require('path');
const express = require('express');
const yaml = require('js-yaml');
const OpenApiValidator = require('express-openapi-validator');
const swaggerUi = require('swagger-ui-express');

function loadControllers(dir) {
  const handlers = {};
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.js') || file.endsWith('.test.js')) continue;
    const name = path.basename(file, '.js');
    const mod = require(path.join(dir, file));
    for (const [fn, value] of Object.entries(mod)) {
      if (typeof value === 'function') handlers[`${name}_${fn}`] = value;
    }
  }
  return handlers;
}

function handlerArgs(req, res, next) {
  const args = [req, res, next];
  if (req.body && Object.keys(req.body).length > 0) args.push(req.body);
  const params = req.openapi.schema.parameters || [];
  for (const p of params) if (p.in === 'query') args.push(req.query[p.name]);
  for (const value of Object.values(req.openapi.pathParams || {})) args.push(value);
  for (const p of params) if (p.in === 'header') args.push(req.headers[p.name.toLowerCase()]);
  return args;
}

function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}

/**
 * @param {object} opts
 * @param {string} opts.specPath - path to openapi.yaml
 * @param {string} opts.controllersDir - folder of controller modules
 * @param {object} opts.securityHandlers - map of security scheme name to async (req, scopes) => true
 * @param {Array<Function>} [opts.before] - middleware to run first (e.g. cors)
 */
function createApp({ specPath, controllersDir, securityHandlers, before = [] }) {
  const spec = yaml.load(fs.readFileSync(specPath, 'utf8'));
  const handlers = loadControllers(controllersDir);

  const app = express();
  app.disable('x-powered-by');
  for (const mw of before) app.use(mw);
  if (process.env.NODE_ENV !== 'test') app.use(requestLogger);
  app.use(express.json({ limit: '1mb' }));

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
  app.get('/api-docs', (req, res) => res.json(spec));

  app.use(
    OpenApiValidator.middleware({
      apiSpec: spec,
      validateRequests: true,
      validateResponses: false,
      validateSecurity: { handlers: securityHandlers },
    }),
  );

  app.use((req, res, next) => {
    const schema = req.openapi && req.openapi.schema;
    const controller = schema && schema['x-swagger-router-controller'];
    const handler = controller && handlers[`${controller}_${schema.operationId}`];
    if (!handler) {
      const err = new Error(`No handler for ${req.method} ${req.path}`);
      err.status = 405;
      return next(err);
    }
    return handler(...handlerArgs(req, res, next));
  });

  // Same error shape oas3-tools produced, so clients see no change
  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    res.status(error.status || 500).json({ message: error.message, errors: error.errors });
  });

  return app;
}

module.exports = { createApp, handlerArgs };
