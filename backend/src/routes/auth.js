// Authentication and tenant onboarding routes
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { sequelize, models } = require('../config/database');
const router = express.Router();
const logger = require('../config/logger');

const { Tenant, User } = models;
const JWT_SECRET = process.env.JWT_SECRET || 'change_this';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
// Force single-tenant default. If env not set, default to 1.
const DEFAULT_TENANT_ID = parseInt(process.env.DEFAULT_TENANT_ID || '1', 10);

function signToken({ userId, tenantId, email }) {
  return jwt.sign({ userId, tenantId, email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// POST /api/auth/register
// Creates a tenant and admin user. For MVP we accept shop domain and a shop access token.
// In a production app you'd use OAuth flow to obtain the token.
router.post('/register', async (req, res, next) => {
  try {
    const { tenantName, storeDomain, accessToken, email, password } = req.body;
    if (!tenantName || !storeDomain || !accessToken || !email || !password) {
      return res.status(400).json({ error: 'Missing fields' });
    }
    const t = await sequelize.transaction();
    try {
      const tenant = await Tenant.create({ name: tenantName, storeDomain, accessToken }, { transaction: t });
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ tenantId: tenant.id, email, passwordHash }, { transaction: t });
      await t.commit();
      const token = signToken({ userId: user.id, tenantId: tenant.id, email: user.email });
      return res.json({ token, tenant: { id: tenant.id, name: tenant.name, storeDomain: tenant.storeDomain } });
    } catch (err) {
      await t.rollback();
      throw err;
    }
  } catch (err) {
    logger.error(err);
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password, tenantId } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
    
    let where = { email };
    if (tenantId) {
        where.tenantId = tenantId;
    }
    
    const user = await User.findOne({ where });
    
    if (!user) return res.status(401).json({ error: 'Invalid credentials or user not found' });
    
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    
    const token = signToken({ userId: user.id, tenantId: user.tenantId, email: user.email });
    return res.json({ token, tenantId: user.tenantId });
  } catch (err) {
    next(err);
  }
});

module.exports = router;