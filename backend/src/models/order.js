const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Order', {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    tenantId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    shopifyId: { type: DataTypes.STRING, allowNull: false },
    orderNumber: { type: DataTypes.STRING, allowNull: true },
    totalPrice: { type: DataTypes.DECIMAL(12,2), allowNull: true },
    currency: { type: DataTypes.STRING, allowNull: true },
    customerId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    raw: { type: DataTypes.JSON, allowNull: true },
    createdAtShopify: { type: DataTypes.DATE, allowNull: true }
  }, { tableName: 'orders', timestamps: true, indexes: [{ fields: ['tenantId','shopifyId'] }] });
};