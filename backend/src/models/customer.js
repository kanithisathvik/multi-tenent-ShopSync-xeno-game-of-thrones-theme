const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Customer', {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    tenantId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    shopifyId: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: true },
    firstName: { type: DataTypes.STRING, allowNull: true },
    lastName: { type: DataTypes.STRING, allowNull: true },
    phone: { type: DataTypes.STRING, allowNull: true },
    defaultAddressCity: { type: DataTypes.STRING, allowNull: true },
    raw: { type: DataTypes.JSON, allowNull: true }
  }, { tableName: 'customers', timestamps: true, indexes: [{ fields: ['tenantId','shopifyId'] }] });
};