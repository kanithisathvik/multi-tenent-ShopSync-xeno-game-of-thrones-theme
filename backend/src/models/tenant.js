// Tenant model: stores shop domain and access token for Shopify
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Tenant', {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    storeDomain: { type: DataTypes.STRING, allowNull: false, unique: true },
    accessToken: { type: DataTypes.TEXT, allowNull: false },
    timezone: { type: DataTypes.STRING, defaultValue: 'UTC' },
    metadata: { type: DataTypes.JSON, allowNull: true }
  }, { tableName: 'tenants', timestamps: true });
};