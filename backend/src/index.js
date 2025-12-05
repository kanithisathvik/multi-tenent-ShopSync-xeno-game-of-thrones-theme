// Entry point: sets up Express, registers routes, starts cron job.
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { sequelize } = require('./config/database');
const authRoutes = require('./routes/auth');
const analyticsRoutes = require('./routes/analytics');
const shopifyRoutes = require('./routes/shopify');
const { startTenantSyncCron } = require('./jobs/sync');
const logger = require('./config/logger');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  credentials: true
}));
app.use(bodyParser.json({ limit: '2mb' }));

app.get('/', (req, res) => res.json({ ok: true, env: process.env.NODE_ENV || 'dev' }));

app.use('/api/auth', authRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/shopify', shopifyRoutes);

// Error handling
app.use((err, req, res, next) => {
  logger.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const PORT = process.env.PORT || 4000;
async function start() {
  try {
    await sequelize.authenticate();
    logger.info('DB connected');
    // Sync models in development (in production use migrations)
    await sequelize.sync(); 
    // Optional: seed demo data for testing
    if (process.env.SEED_DEMO === '1') {
      try {
        const { runDemoSeed } = require('./seed/demo');
        await runDemoSeed();
        logger.info('Demo data seeded');
      } catch (e) {
        logger.warn('Demo seed failed', e.message);
      }
    }
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
    // Start background cron
    startTenantSyncCron();
  } catch (err) {
    logger.error('Failed to start', err);
    process.exit(1);
  }
}
start();