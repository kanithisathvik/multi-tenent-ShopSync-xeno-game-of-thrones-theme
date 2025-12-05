// Webhook endpoint and optional manual sync trigger (no auth).
const express = require('express');
const { models } = require('../config/database');
const { syncTenant } = require('../jobs/sync');
const logger = require('../config/logger');

const router = express.Router();
const { Tenant, Customer, Order, Product } = models;

// Raw webhook POST for orders/create. Shopify will post to this endpoint.
// For security, you should verify HMAC signature using the webhook secret in production.
router.post('/webhooks/orders-create', express.json({ type: '*/*' }), async (req, res) => {
  try {
    const event = req.body; // Shopify order json
    const shop = req.headers['x-shopify-shop-domain'];
    if (!shop) {
      logger.warn('Webhook missing x-shopify-shop-domain');
      return res.status(400).end();
    }
    const tenant = await Tenant.findOne({ where: { storeDomain: shop } });
    if (!tenant) {
      logger.warn('Tenant not found for shop', shop);
      return res.status(404).end();
    }
    const o = event;
    // upsert customer if exists in payload
    let customerId = null;
    if (o.customer && o.customer.id) {
      const [cust] = await Customer.upsert({
        tenantId: tenant.id,
        shopifyId: String(o.customer.id),
        email: o.customer.email,
        firstName: o.customer.first_name,
        lastName: o.customer.last_name,
        raw: o.customer
      }, { returning: true });
      // upsert returns not standardized across dialects; fetch mapping
      const found = await Customer.findOne({ where: { tenantId: tenant.id, shopifyId: String(o.customer.id) } });
      customerId = found && found.id;
    }
    // Upsert order
    await Order.upsert({
      tenantId: tenant.id,
      shopifyId: String(o.id),
      orderNumber: String(o.order_number),
      totalPrice: parseFloat(o.total_price || 0),
      currency: o.currency || o.presentment_currency || null,
      customerId,
      raw: o,
      createdAtShopify: o.created_at
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    logger.error('Webhook handler error', err);
    return res.status(500).end();
  }
});

// Unprotected route: POST /api/shopify/sync-now/:tenantId - trigger sync for a tenant
router.post('/sync-now/:tenantId', async (req, res) => {
  try {
    const tenantId = parseInt(req.params.tenantId, 10) || parseInt(req.headers['x-tenant-id'], 10);
    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant) return res.status(404).json({ error: 'Tenant not found' });
    await syncTenant(tenant);
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;