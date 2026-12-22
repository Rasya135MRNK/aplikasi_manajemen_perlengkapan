const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SymptomRule = sequelize.define('SymptomRule', {
  keyword: { type: DataTypes.STRING(150), allowNull: false },
  synonyms: { type: DataTypes.TEXT, allowNull: true },
  component: { type: DataTypes.STRING(100), allowNull: true },
  itemId: { type: DataTypes.INTEGER, allowNull: true },
  categoryId: { type: DataTypes.INTEGER, allowNull: true },
  confidence: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0.7 },
  instruction: { type: DataTypes.TEXT, allowNull: true },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
}, {
  tableName: 'symptom_rules',
  freezeTableName: true,
});

module.exports = SymptomRule;
