const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Item = sequelize.define('Item', {
  name: { type: DataTypes.STRING(150), allowNull: false },
  categoryId: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  stock: { type: DataTypes.INTEGER, defaultValue: 0, validate: { min: 0 } },
  minStock: { type: DataTypes.INTEGER, defaultValue: 5, validate: { min: 0 } },
  unit: { type: DataTypes.STRING(20), defaultValue: 'pcs' },
  image: { type: DataTypes.STRING(255), allowNull: true },
  // Bengkel spare-part fields
  partNumber: { type: DataTypes.STRING(100), allowNull: true },
  brand: { type: DataTypes.STRING(100), allowNull: true },
  compatibility: { type: DataTypes.TEXT, allowNull: true },
  costPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  sellPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
  location: { type: DataTypes.STRING(100), allowNull: true },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
}, {
  tableName: 'items',
  freezeTableName: true,
});

module.exports = Item;
