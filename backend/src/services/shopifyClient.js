// Shopify REST Admin API lightweight client using axios.
// Methods: fetchCustomers, fetchProducts, fetchOrders (paged). Accepts tenant (contains storeDomain, accessToken)
const axios = require('axios');
const logger = require('../config/logger');

function createClientForTenant(tenant) {
  const instance = axios.create({
    baseURL: `https://${tenant.storeDomain}/admin/api/2024-04`,
    headers: {
      'X-Shopify-Access-Token': tenant.accessToken,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    timeout: 30_000
  });
  return instance;
}

// paginated fetch helper for Shopify (cursor-based or page_info)
async function fetchPaginated(client, path, params = {}) {
  let results = [];
  let nextLink = null;
  let url = path;
  let localParams = { ...params, limit: 250 };
  try {
    const resp = await client.get(url, { params: localParams });
    // assume body.{resource} exists
    const key = Object.keys(resp.data)[0];
    results.push(...(resp.data[key] || []));
    // Shopify uses Link header for pagination; for this MVP we only fetch first page for simplicity
    // If you need full paging, parse resp.headers.link and iterate with page_info
    return results;
  } catch (err) {
    logger.warn('Shopify fetch failed', err.message);
    return results;
  }
}

async function fetchCustomers(tenant) {
  const client = createClientForTenant(tenant);
  const data = await fetchPaginated(client, '/customers.json');
  return data;
}
async function fetchProducts(tenant) {
  const client = createClientForTenant(tenant);
  const data = await fetchPaginated(client, '/products.json');
  return data;
}
async function fetchOrders(tenant, params = { status: 'any' }) {
  const client = createClientForTenant(tenant);
  const data = await fetchPaginated(client, '/orders.json', params);
  return data;
}

module.exports = { fetchCustomers, fetchProducts, fetchOrders, createClientForTenant };