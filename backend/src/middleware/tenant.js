// Ensures tenantId in route matches authenticated user's tenantId (if present).
function tenantMatchMiddleware(req, res, next) {
  // If URL contains tenantId param or body/headers, verify it matches authenticated user's tenantId
  const tokenTenant = req.user && req.user.tenantId;
  const paramTenant = req.params.tenantId || req.body.tenantId || req.headers['x-tenant-id'];
  if (paramTenant && tokenTenant && String(paramTenant) !== String(tokenTenant)) {
    return res.status(403).json({ error: 'Tenant access mismatch' });
  }
  // enforce tenant presence
  if (!tokenTenant) return res.status(401).json({ error: 'Missing tenant in token' });
  next();
}

module.exports = { tenantMatchMiddleware };