// Sequelize initialization
const { Sequelize } = require('sequelize');

let sequelize;
if ((process.env.DB_DIALECT || '').toLowerCase().includes('sqlite') || process.env.USE_SQLITE === '1') {
  // Quick local dev fallback (no external MySQL required)
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.SQLITE_FILE || 'dev.sqlite',
    logging: false
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'shopify_mvp',
    process.env.DB_USERNAME || 'root',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT || 3306,
      dialect: 'mysql',
      logging: false,
      pool: { max: 10, min: 0, acquire: 30000, idle: 10000 }
    }
  );
}

const models = require('../models')(sequelize);

module.exports = { sequelize, Sequelize, models };