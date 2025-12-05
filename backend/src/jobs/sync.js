// Cron job that runs hourly to sync customers/products/orders for all tenants.
const cron = require('node-cron');
const logger = require('../config/logger');
const { models } = require('../config/database');
const { fetchCustomers, fetchProducts, fetchOrders } = require('../services/shopifyClient');

const { Tenant, Customer, Product, Order } = models;

async function syncTenant(tenant) {
  logger.info(`Syncing tenant ${tenant.id} (${tenant.storeDomain})`);
  try {
    // Customers
    const customers = await fetchCustomers(tenant);
    for (const c of customers) {
      await Customer.upsert({
        tenantId: tenant.id,
        shopifyId: String(c.id),
        email: c.email,
        firstName: c.first_name,
        lastName: c.last_name,
        phone: c.phone,
        raw: c
      });
    }
    // Products
    const products = await fetchProducts(tenant);
    for (const p of products) {
      const variant = (p.variants && p.variants[0]) || {};
      await Product.upsert({
        tenantId: tenant.id,
        shopifyId: String(p.id),
        title: p.title,
        sku: variant.sku || null,
        price: variant.price || null,
        raw: p
      });
    }
    // Orders
    const orders = await fetchOrders(tenant);
    for (const o of orders) {
      // Find or create customer mapping
      let customerId = null;
      if (o.customer && o.customer.id) {
        const existing = await Customer.findOne({ where: { tenantId: tenant.id, shopifyId: String(o.customer.id) } });
        if (existing) customerId = existing.id;
        else {
          const newC = await Customer.create({
            tenantId: tenant.id,
            shopifyId: String(o.customer.id),
            email: o.customer.email,
            firstName: o.customer.first_name,
            lastName: o.customer.last_name,
            raw: o.customer
          });
          customerId = newC.id;
        }
      }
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
    }
    logger.info(`Tenant ${tenant.id} sync finished`);
  } catch (err) {
    logger.error('Sync tenant failed', err);
  }
}

function startTenantSyncCron() {
  // Run hourly at minute 5 to avoid minute 0 collisions
  cron.schedule('5 * * * *', async () => {
    logger.info('Starting tenant sync cron job');
    try {
      const tenants = await Tenant.findAll();
      for (const t of tenants) {
        // Run per-tenant sync sequentially to avoid hitting API rate limits in MVP
        // In production, consider queueing with concurrency limits
        await syncTenant(t);
      }
      logger.info('Cron sync finished');
    } catch (err) {
      logger.error('Cron failed', err);
    }
  }, { timezone: 'UTC' });
}

module.exports = { startTenantSyncCron, syncTenant };