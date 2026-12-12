# Tapiro

[![CI](https://github.com/CDevmina/Tapiro/actions/workflows/ci.yml/badge.svg)](https://github.com/CDevmina/Tapiro/actions/workflows/ci.yml) [![Build and deploy](https://github.com/CDevmina/Tapiro/actions/workflows/deploy.yml/badge.svg?branch=Development)](https://github.com/CDevmina/Tapiro/actions/workflows/deploy.yml)

**Live:** https://black-coast-091610900.5.azurestaticapps.net
**Demo shop (Mercato):** https://witty-smoke-02de6bd00.6.azurestaticapps.net

Tapiro builds a preference profile for each shopper from the purchases and searches that stores send
it. The shopper can see that profile, change it, and decide which stores may read it. Stores get an
API to send data in and read preferences back, and they only get an answer for shoppers who said yes
to that store.

Mercato is a pretend shop wired to the Tapiro API. Press "Simulate six months of shopping" and the
products re-sort around what the demo shopper likes. The Tapiro panel shows what the shop sent and
what came back.

![Mercato re-sorting its products from a Tapiro profile](docs/img/mercato-demo.gif)

On the Tapiro home page, press "Log in as demo user" or "Log in as demo store". The logins are
listed there too. Demo data resets every night.

## How it works

```mermaid
flowchart LR
    Web["Tapiro web app<br/>React + Auth0"]
    Shop["Mercato demo shop<br/>React"]
    Auth0(["Auth0"])
    Internal["Internal API<br/>Express"]
    External["Store API<br/>Express, API keys"]
    ML["ML service<br/>FastAPI + Sentence Transformers"]
    Mongo[("MongoDB Atlas")]
    Redis[("Upstash Redis")]

    Web -- login --> Auth0
    Web -- "JWT" --> Internal
    Shop -- "X-API-Key" --> External
    External -- "purchases, searches" --> ML
    ML -- "preferences" --> Mongo
    Internal --> Mongo
    External --> Mongo
    Internal & External & ML --> Redis
```

1. A store sends purchases and searches to the Store API with its API key.
2. The ML service matches each item to a category in the taxonomy (`ml-service/app/data/taxonomy.yaml`)
   using `all-MiniLM-L6-v2` embeddings, then updates the shopper's preference scores.
3. The shopper logs in to the web app to see their profile, turn data sharing on or off, and allow
   or block individual stores.
4. Stores read preferences back through the Store API, but only for shoppers who allow it.

Store API docs: [authentication](authentication.md), [data submission](data_submission.md),
[preference retrieval](preference_retrieval.md), [taxonomy](taxonomy.md).

## What's in it

**Web app (`web/`).** React 19, Vite, Tailwind CSS 4, Flowbite, TanStack Query and Auth0.

- Shoppers sign up, take a short taste quiz to start their profile, then get a dashboard with their
  interest scores, the stores that can see them, spending by category and recent activity.
- Each interest can be edited or removed. Privacy settings turn data sharing off for every store at
  once.
- A store sends shoppers to `/connect/<storeId>`, a consent page that shows exactly which interest
  scores that store would see before they press Allow or Don't allow.
- Stores get their own dashboard: create and revoke API keys, see API usage, and copy their Connect
  link.

![Shopper dashboard](docs/img/dashboard.webp)

![The Connect page a store sends shoppers to](docs/img/connect.webp)

**Internal API (`tapiro-api-internal/`).** Express 5 with oas3-tools, described in
`api/openapi.yaml`. It serves the web app.

- Checks the Auth0 access token on every request, and reads the user or store role from it.
- Creates store API keys. Only a SHA-256 hash of each key is stored, and the full key is shown once.
- Revoking a key also writes a revocation marker to Redis, so a cached key stops working straight away
  instead of when its cache entry runs out.
- `npm run seed:demo` creates the demo shopper, the demo store and their history.

**Store API (`tapiro-api-external/`).** The public API stores call with `X-API-Key`.

- Keys are looked up by hash and compared in constant time. Each call is logged for the store's usage
  page.
- Access is denied by default. A store gets a shopper's data only if that shopper has sharing on and
  has allowed that store, and hasn't blocked it. Every refusal, including "no such user", is the same
  403, so a store can't use the API to find out who has a Tapiro account.
- The demo shop's API key ships in its JavaScript, so that key can only ever reach demo users.

**ML service (`ml-service/`).** Python 3.12, FastAPI and Sentence Transformers on the CPU (PyTorch
2.15). It only accepts calls from the two APIs, which share `AI_SERVICE_API_KEY` with it. Besides
interest scores it can fill in a few demographic guesses from shopping history, which the shopper can
switch off.

**Demo shop (`demo/`).** Mercato, a React 19 and Tailwind store that calls the Store API the way a real
shop would.

## Run it locally

You need Docker and an Auth0 tenant (the free plan works). `.env.example` lists what to set up in
Auth0.

```bash
git clone https://github.com/CDevmina/Tapiro.git && cd Tapiro
cp .env.example .env   # fill in the Auth0 values and AI_SERVICE_API_KEY
docker compose up --build
```

- Web app: http://localhost:5173
- Demo shop: http://localhost:5174
- Internal API docs: http://localhost:3000/docs
- Store API docs: http://localhost:3001/docs

To load the demo user, demo store and sample shopping data:

```bash
docker compose exec \
  -e DEMO_STORE_API_KEY=$(openssl rand -hex 32) \
  -e DEMO_USER_PASSWORD=pick-one -e DEMO_STORE_PASSWORD=pick-one \
  tapiro-api-internal npm run seed:demo
```

The script creates the two demo users in your Auth0 tenant. Add `-e SKIP_AUTH0=1` to load only the
MongoDB data.

Tests:

```bash
cd tapiro-api-internal && npm ci && npm test
cd tapiro-api-external && npm ci && npm test
cd web && npm ci && npm run build    # type check and build
```

CI runs the API tests, builds both frontends and builds the ML service image on every pull request.

## Deployment

- The three backend services run on Azure Container Apps and scale to zero when idle, so the first
  request after a quiet spell takes a few seconds. The ML service has internal ingress only, so it
  can't be reached from the internet.
- The web app and the demo shop are on Azure Static Web Apps (Free).
- Data lives in MongoDB Atlas and Upstash Redis.
- `.github/workflows/deploy.yml` runs CI, builds the images, pushes them to GHCR and deploys on every
  push to `Development`. It also runs every night to re-seed the demo.
- `deploy/azure/setup.sh` does the one-time Azure setup and is safe to re-run. GitHub Actions signs in
  to Azure with a federated credential, so no Azure password is stored in the repo.

## Secrets

Nothing secret is committed. Locally everything lives in a git-ignored `.env`. In Azure the Auth0
client secret, the database URLs and `AI_SERVICE_API_KEY` are Container Apps secrets, passed in by
`setup.sh` from your shell and never written to disk.

## Stack

- Frontend: React 19, Vite 8, Tailwind CSS 4, Flowbite, TanStack Query, React Router 7, Auth0
- APIs: Node.js 24, Express 5, oas3-tools (OpenAPI 3.0), Jest
- ML: Python 3.12, FastAPI, Sentence Transformers (`all-MiniLM-L6-v2`, CPU)
- Data: MongoDB, Redis
- Hosting: Azure Container Apps, Azure Static Web Apps, MongoDB Atlas, Upstash
- CI/CD: GitHub Actions, GHCR, Dependabot
