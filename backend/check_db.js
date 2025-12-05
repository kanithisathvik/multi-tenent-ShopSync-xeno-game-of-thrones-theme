const { Sequelize } = require('sequelize');
const { models, sequelize } = require('./src/config/database');

async function check() {
  try {
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');

    const tenants = await models.Tenant.findAll();
    console.log('Tenants:', JSON.stringify(tenants, null, 2));

    for (const t of tenants) {
      const orderCount = await models.Order.count({ where: { tenantId: t.id } });
      const productCount = await models.Product.count({ where: { tenantId: t.id } });
      console.log(`Tenant ${t.id} (${t.name}): ${orderCount} orders, ${productCount} products`);
    }

  } catch (error) {
    console.error('Unable to connect to the database:', error);
  } finally {
    await sequelize.close();
  }
}

check();
