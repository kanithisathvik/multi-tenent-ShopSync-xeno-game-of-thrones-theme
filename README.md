# Shopify Multi-Tenant Data Ingestion & Insights (MVP)

Monorepo with backend (Node.js, Express, Sequelize, MySQL) and frontend (React).

Structure:
- /backend
  - src/{config,models,middleware,routes,services,jobs}
- /frontend
  - src/{components,pages,api}

Features:
- Multi-tenant architecture (tenantId isolation)
- Tenant onboarding & email auth
- Shopify REST Admin API ingestion (Customers, Products, Orders)
- Webhook endpoint for orders/create
- Cron hourly sync across tenants
- Analytics APIs: summary, orders-by-date, top-customers
- React dashboard: KPI cards, trend chart, top customers, date ranges

Environment
- Copy `.env.example` to `.env` in /backend and fill values.

Deployment
- Backend: `npm start` runs server. For production ensure NODE_ENV=production and DB vars set.
- Frontend: `npm run build` then serve static build (Render-friendly `npm start` uses `serve`).

Migration
- See `migrations/001_init_schema.sql` for MySQL schema.

Webhook
- Example webhook subscription payload is in `WEBHOOK_SAMPLE.json`.

Next: install deps and run
- Backend:
  - cd backend
  - npm install
  - Set .env and create DB (or use SQLite)
  - Run migration SQL
  - npm run start:sqlite
- Frontend:
  - cd frontend
  - npm install
  - npm start (development) or npm run build && npm start (production)

## Assumptions
- Local Dev Shortcut: Set `DB_DIALECT=sqlite` to run without MySQL using `dev.sqlite` file.
 - Demo Mode: Set `SEED_DEMO=1` to auto-create a demo tenant and fake data.
 - Single-tenant mode: Set `DEFAULT_TENANT_ID=<id>` to allow login with only email/password (all users authenticated against this tenant).
- OAuth flow skipped: direct access token stored per tenant (simplifies MVP).
- Pagination: Only first page (limit 250) fetched for each resource; full historical sync omitted.
- Webhooks: Only `orders/create` implemented; signature (HMAC) verification not enforced in MVP.
- Multi-tenancy isolation via `tenantId` foreign keys; no row-level security features from DB used.
- No background queue; cron runs sequentially to avoid Shopify API rate limits.
- Frontend login assumes tenant already registered (manual POST to /api/auth/register or future UI step).
- Currency conversions not handled; revenue aggregation assumes single currency per tenant.

## Architecture (High-Level)
```
   +----------------------+        +-----------------------+
   |   React Frontend    |<-----> |  Express API (JWT)    |
   |  (Dashboard, Login) |        | Routes: /auth /analytics /shopify
   +----------+-----------+        +-----------+-----------+
              | JWT Token                        |
              |                                  | Sequelize ORM
              v                                  v
        Browser Storage                +-----------------------+
                                       |   MySQL (Multi-tenant) |
                                       | tenants, users,        |
                                       | customers, products,   |
                                       | orders                 |
                                       +-----------+-----------+
                                                   ^
                                Cron (hourly) +----+----+ Webhook (orders/create)
                                               | Shopify REST Admin API |
                                               +------------------------+
```

## Data Models (Simplified)
- Tenant(id, name, storeDomain, accessToken, timezone, metadata)
- User(id, tenantId, email, passwordHash, role)
- Customer(id, tenantId, shopifyId, email, firstName, lastName, phone, raw)
- Product(id, tenantId, shopifyId, title, sku, price, raw)
- Order(id, tenantId, shopifyId, orderNumber, totalPrice, currency, customerId, raw, createdAtShopify)

## API Endpoints
Auth:
- Login UI removed; backend auth endpoints are not required for running the app.

Demo Credentials (when `SEED_DEMO=1`)
- Email: `demo@xeno.test`
- Password: `demo1234`
- Tenant: auto-created with storeDomain `demo.myshopify.com`

Analytics (no auth; tenant via path):
- GET `/api/analytics/summary/:tenantId` -> revenue, ordersCount, avgOrderValue, customersCount
- GET `/api/analytics/orders-by-date/:tenantId?startDate=&endDate=` -> [{ date, orders, revenue }]
- GET `/api/analytics/top-customers/:tenantId` -> [{ customerId, name/email, ordersCount, totalSpent }]

Shopify Integration:
- POST `/api/shopify/webhooks/orders-create` (Shopify calls) -> upsert order + customer
- POST `/api/shopify/sync-now/:tenantId` -> trigger immediate sync for tenant (no auth)

## Ingestion Flow
1. Tenant registers (storeDomain + accessToken stored).
2. Cron hourly: fetch customers, products, orders (first page) per tenant.
3. Webhook updates in near-real-time for new orders.
4. Aggregation endpoints compute metrics using SQL (Sequelize functions).

## Gaps / Future Enhancements
- Implement OAuth app installation flow (remove direct token entry).
- Add pagination loop (parse Link header) for full historical sync.
- Add more webhooks (customers/update, products/update) + HMAC validation.
- Track line items & product performance metrics (sales per product).
- Add abandoned cart & checkout started event ingestion (custom events table).
- Introduce queue (e.g., RabbitMQ) for scalable, concurrent ingestion.
- Rate limit backoff and retry handling for Shopify API failures.
- Add UI for tenant registration + password reset.
- Implement role-based access control beyond simple JWT payload.
- Add tests (unit/integration) & CI pipeline.
- Add environment-specific config & secure secret management.

## Production Hardening Checklist
- HMAC verification for webhooks.
- Secure secret storage (Vault / env injection) & rotate JWT secret.
- Add request logging + structured correlation IDs.
- Implement health/readiness endpoints.
- Add metrics & monitoring (Prometheus, etc.).
- Enforce TLS termination & security headers.

## Next Steps to Productionize
1. Replace direct token onboarding with Shopify OAuth app flow.
2. Add robust pagination to ingest all historical data.
3. Implement retry/backoff & queue for sync tasks.
4. Extend schema: order line items, events (abandoned_cart, checkout_started).
5. Build test suite & automate migrations.
6. Deploy on Render/Railway with separate staging & prod environments.
7. Add richer dashboard: product performance, cohort metrics, LTV, AOV trend, retention curves.

## Known Limitations
- No HMAC verification: webhook authenticity not guaranteed.
- Pagination limited to first page of each resource.
- Orders may reference customers not yet ingested (MVP creates on demand).
- Currency differences not normalized.
- No rate limit monitoring; potential silent data gaps.
