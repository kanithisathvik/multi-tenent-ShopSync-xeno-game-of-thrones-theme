const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Product', {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    tenantId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    shopifyId: { type: DataTypes.STRING, allowNull: false },
    title: { type: DataTypes.STRING, allowNull: true },
    sku: { type: DataTypes.STRING, allowNull: true },
    price: { type: DataTypes.DECIMAL(12,2), allowNull: true },
    vendor: { type: DataTypes.STRING, allowNull: true },
    productType: { type: DataTypes.STRING, allowNull: true },
    raw: { type: DataTypes.JSON, allowNull: true }
  }, { tableName: 'products', timestamps: true, indexes: [{ fields: ['tenantId','shopifyId'] }] });
};