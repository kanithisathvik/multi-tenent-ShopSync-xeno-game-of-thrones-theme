// Exports Sequelize models. Each model defined in its own file.
const TenantModel = require('./tenant');
const UserModel = require('./user');
const CustomerModel = require('./customer');
const ProductModel = require('./product');
const OrderModel = require('./order');

module.exports = (sequelize) => {
  const Tenant = TenantModel(sequelize);
  const User = UserModel(sequelize);
  const Customer = CustomerModel(sequelize);
  const Product = ProductModel(sequelize);
  const Order = OrderModel(sequelize);

  // Associations
  Tenant.hasMany(User, { foreignKey: 'tenantId', onDelete: 'CASCADE' });
  User.belongsTo(Tenant, { foreignKey: 'tenantId' });

  Tenant.hasMany(Customer, { foreignKey: 'tenantId', onDelete: 'CASCADE' });
  Customer.belongsTo(Tenant, { foreignKey: 'tenantId' });

  Tenant.hasMany(Product, { foreignKey: 'tenantId', onDelete: 'CASCADE' });
  Product.belongsTo(Tenant, { foreignKey: 'tenantId' });

  Tenant.hasMany(Order, { foreignKey: 'tenantId', onDelete: 'CASCADE' });
  Order.belongsTo(Tenant, { foreignKey: 'tenantId' });

  // Order <-> Customer association
  Customer.hasMany(Order, { foreignKey: 'customerId' });
  Order.belongsTo(Customer, { foreignKey: 'customerId' });

  return { Tenant, User, Customer, Product, Order };
};